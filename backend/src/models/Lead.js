const { query } = require("../utils/db");
const Customer = require("./Customer");
const ExchangeBike = require("./ExchangeBike");

/** Returns "1st follow up done", "2nd follow up done", ... */
function followupStageLabel(count) {
  if (count == null || count < 1) return "";
  const n = Number(count);
  if (n === 1) return "1st follow up done";
  if (n === 2) return "2nd follow up done";
  if (n === 3) return "3rd follow up done";
  const last = n % 10;
  const tens = Math.floor(n / 10) % 10;
  const suffix = last === 1 && tens !== 1 ? "st" : last === 2 && tens !== 1 ? "nd" : last === 3 && tens !== 1 ? "rd" : "th";
  return `${n}${suffix} follow up done`;
}

async function getById(leadId) {
  const rows = await query(
    `SELECT
       l.*,
       c.name AS customer_name,
       c.nic AS customer_nic,
       c.phone AS customer_phone,
       c.address AS customer_address,
       c.city AS customer_city,
       bm.model_name AS bike_model_name,
       u.name AS salesperson_name
     FROM leads l
     JOIN customers c ON c.customer_id = l.customer_id
     JOIN bike_models bm ON bm.bike_model_id = l.bike_model_id
     JOIN users u ON u.user_id = l.assigned_salesperson
     WHERE l.lead_id = ?
     LIMIT 1`,
    [leadId],
  );
  if (!rows[0]) return null;

  const followups = await query(
    "SELECT followup_id, followup_date, notes, status, created_by, created_at FROM followups WHERE lead_id = ? ORDER BY followup_date DESC, followup_id DESC",
    [leadId],
  );
  const exchange = await query("SELECT * FROM exchange_bikes WHERE lead_id = ? LIMIT 1", [leadId]);
  const sale = await query("SELECT * FROM sales WHERE lead_id = ? LIMIT 1", [leadId]);

  const followup_count = followups.length;
  const followup_stage = followupStageLabel(followup_count);
  return { ...rows[0], followups, followup_count, followup_stage, exchange_bike: exchange[0] || null, sale: sale[0] || null };
}

async function list({ status, source, salesperson, from, to, q, payment_type, bike_model_id, color_preference }) {
  const where = [];
  const params = [];

  if (status) {
    where.push("l.status = ?");
    params.push(status);
  }
  if (source) {
    where.push("l.inquiry_source = ?");
    params.push(source);
  }
  if (salesperson) {
    where.push("l.assigned_salesperson = ?");
    params.push(Number(salesperson));
  }
  if (from) {
    where.push("DATE(l.created_at) >= DATE(?)");
    params.push(from);
  }
  if (to) {
    where.push("DATE(l.created_at) <= DATE(?)");
    params.push(to);
  }
  if (q) {
    where.push("(c.name LIKE ? OR c.phone LIKE ? OR c.nic LIKE ?)");
    const like = `%${q}%`;
    params.push(like, like, like);
  }
  if (payment_type) {
    where.push("l.payment_type = ?");
    params.push(payment_type);
  }
  if (bike_model_id) {
    where.push("l.bike_model_id = ?");
    params.push(Number(bike_model_id));
  }
  if (color_preference) {
    where.push("TRIM(LOWER(l.color_preference)) = TRIM(LOWER(?))");
    params.push(color_preference);
  }

  const sqlWhere = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const rows = await query(
    `SELECT
       l.lead_id, l.status, l.inquiry_source, l.payment_type, l.next_followup_date,
       l.color_preference, l.created_at,
       c.customer_id, c.name AS customer_name, c.phone AS customer_phone, c.nic AS customer_nic,
       bm.bike_model_id, bm.model_name AS bike_model_name,
       u.user_id AS salesperson_id, u.name AS salesperson_name,
       (SELECT COUNT(*) FROM followups f2 WHERE f2.lead_id = l.lead_id) AS followup_count
     FROM leads l
     JOIN customers c ON c.customer_id = l.customer_id
     JOIN bike_models bm ON bm.bike_model_id = l.bike_model_id
     JOIN users u ON u.user_id = l.assigned_salesperson
     ${sqlWhere}
     ORDER BY l.lead_id DESC
     LIMIT 200`,
    params,
  );

  return rows.map((r) => ({
    ...r,
    followup_count: Number(r.followup_count) || 0,
    followup_stage: followupStageLabel(Number(r.followup_count) || 0),
  }));
}

async function create(payload, createdByUserId) {
  const { customer, ...lead } = payload;

  // v1: always create a customer record (can be improved later to reuse by NIC/phone)
  const customerRow = await Customer.create(customer);

  const result = await query(
    `INSERT INTO leads
      (customer_id, bike_model_id, color_preference, inquiry_source, payment_type, loan_amount, down_payment,
       status, assigned_salesperson, next_followup_date, notes, created_by)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,?)`,
    [
      customerRow.customer_id,
      lead.bike_model_id,
      lead.color_preference || null,
      lead.inquiry_source,
      lead.payment_type,
      lead.loan_amount ?? null,
      lead.down_payment ?? null,
      "new_inquiry",
      lead.assigned_salesperson,
      lead.next_followup_date ? lead.next_followup_date.substring(0, 10) : null,
      lead.notes || null,
      createdByUserId,
    ],
  );

  const leadId = result.insertId;
  if (lead.payment_type === "bike_exchange" && lead.exchange_bike && typeof lead.exchange_bike === "object") {
    await ExchangeBike.upsert(leadId, lead.exchange_bike);
  }
  return getById(leadId);
}

async function update(leadId, patch, updatedByUserId) {
  const allowed = [
    "bike_model_id",
    "color_preference",
    "inquiry_source",
    "payment_type",
    "loan_amount",
    "down_payment",
    "status",
    "assigned_salesperson",
    "next_followup_date",
    "notes",
  ];

  const sets = [];
  const params = [];
  for (const key of allowed) {
    if (!(key in patch)) continue;
    sets.push(`${key} = ?`);
    if (key === "next_followup_date") {
      params.push(patch[key] ? String(patch[key]).substring(0, 10) : null);
    } else {
      params.push(patch[key] ?? null);
    }
  }

  if (!sets.length) return getById(leadId);

  sets.push("updated_by = ?");
  params.push(updatedByUserId);
  params.push(leadId);

  const result = await query(`UPDATE leads SET ${sets.join(", ")} WHERE lead_id = ?`, params);
  if (result.affectedRows === 0) return null;
  return getById(leadId);
}

module.exports = { getById, list, create, update, followupStageLabel };

