const { query } = require("../utils/db");
const { followupStageLabel } = require("./Lead");

async function create({ lead_id, followup_date, notes }, createdByUserId) {
  const date = String(followup_date).substring(0, 10);
  const result = await query(
    "INSERT INTO followups (lead_id, followup_date, notes, created_by) VALUES (?,?,?,?)",
    [lead_id, date, notes || null, createdByUserId],
  );

  // also update lead next_followup_date for quick dashboards
  await query("UPDATE leads SET next_followup_date = ? WHERE lead_id = ?", [date, lead_id]);

  const rows = await query("SELECT * FROM followups WHERE followup_id = ? LIMIT 1", [result.insertId]);
  return rows[0] || null;
}

/** Today's follow-ups: leads where next_followup_date = today (one row per lead) */
async function listToday() {
  const rows = await query(
    `SELECT
       l.lead_id,
       l.next_followup_date AS followup_date,
       l.notes,
       c.name AS customer_name,
       c.phone AS customer_phone,
       bm.model_name AS bike_model_name,
       u.name AS salesperson_name,
       (SELECT COUNT(*) FROM followups f2 WHERE f2.lead_id = l.lead_id) AS followup_count
     FROM leads l
     JOIN customers c ON c.customer_id = l.customer_id
     JOIN bike_models bm ON bm.bike_model_id = l.bike_model_id
     JOIN users u ON u.user_id = l.assigned_salesperson
     WHERE l.next_followup_date = CURDATE()
     ORDER BY l.lead_id DESC`,
  );
  return rows.map((r) => ({
    ...r,
    followup_count: Number(r.followup_count) || 0,
    followup_stage: followupStageLabel(Number(r.followup_count) || 0),
  }));
}

async function listOverdue() {
  return query(
    `SELECT
       f.followup_id, f.lead_id, f.followup_date, f.notes, f.status, f.created_at,
       c.name AS customer_name, c.phone AS customer_phone,
       bm.model_name AS bike_model_name,
       u.name AS salesperson_name
     FROM followups f
     JOIN leads l ON l.lead_id = f.lead_id
     JOIN customers c ON c.customer_id = l.customer_id
     JOIN bike_models bm ON bm.bike_model_id = l.bike_model_id
     JOIN users u ON u.user_id = l.assigned_salesperson
     WHERE f.followup_date < CURDATE()
       AND f.status = 'pending'
     ORDER BY f.followup_date ASC, f.followup_id DESC`,
  );
}

module.exports = { create, listToday, listOverdue };

