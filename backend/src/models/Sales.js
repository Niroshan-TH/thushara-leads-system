const { query } = require("../utils/db");

async function list() {
  return query(
    `SELECT
       s.sale_id, s.lead_id, s.customer_id, s.bike_model_id, s.color, s.payment_type,
       s.delivery_date, s.sold_by, s.created_at,
       c.name AS customer_name,
       bm.model_name AS bike_model_name,
       u.name AS sold_by_name
     FROM sales s
     JOIN customers c ON c.customer_id = s.customer_id
     JOIN bike_models bm ON bm.bike_model_id = s.bike_model_id
     JOIN users u ON u.user_id = s.sold_by
     ORDER BY s.sale_id DESC
     LIMIT 200`,
  );
}

async function convertFromLead(leadId, { sold_by, delivery_date }) {
  const existing = await query("SELECT sale_id FROM sales WHERE lead_id = ? LIMIT 1", [leadId]);
  if (existing[0]) return "ALREADY_SOLD";

  const leadRows = await query("SELECT * FROM leads WHERE lead_id = ? LIMIT 1", [leadId]);
  const lead = leadRows[0];
  if (!lead) return null;

  const date = delivery_date ? String(delivery_date).substring(0, 10) : null;

  const result = await query(
    `INSERT INTO sales (lead_id, customer_id, bike_model_id, color, payment_type, delivery_date, sold_by)
     VALUES (?,?,?,?,?,?,?)`,
    [lead.lead_id, lead.customer_id, lead.bike_model_id, lead.color_preference || null, lead.payment_type, date, sold_by],
  );

  await query("UPDATE leads SET status = 'sold' WHERE lead_id = ?", [leadId]);

  const rows = await query("SELECT * FROM sales WHERE sale_id = ? LIMIT 1", [result.insertId]);
  return rows[0] || null;
}

module.exports = { list, convertFromLead };

