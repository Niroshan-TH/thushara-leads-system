const { query } = require("../utils/db");

async function get() {
  const [
    leads_today,
    leads_this_month,
    followups_today,
    bikes_sold_total,
    best_selling_model_rows,
    salesperson_perf_rows,
  ] = await Promise.all([
    query("SELECT COUNT(*) AS count FROM leads WHERE DATE(created_at) = CURDATE()"),
    query("SELECT COUNT(*) AS count FROM leads WHERE YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())"),
    query("SELECT COUNT(*) AS count FROM leads WHERE next_followup_date = CURDATE()"),
    query("SELECT COUNT(*) AS count FROM sales"),
    query(
      `SELECT bm.model_name, COUNT(*) AS count
       FROM sales s
       JOIN bike_models bm ON bm.bike_model_id = s.bike_model_id
       GROUP BY bm.model_name
       ORDER BY count DESC
       LIMIT 1`,
    ),
    query(
      `SELECT u.user_id, u.name, COUNT(s.sale_id) AS sales_count
       FROM users u
       LEFT JOIN sales s ON s.sold_by = u.user_id
       WHERE u.status = 'active'
       GROUP BY u.user_id, u.name
       ORDER BY sales_count DESC, u.name ASC
       LIMIT 20`,
    ),
  ]);

  return {
    leads_today: leads_today[0]?.count || 0,
    leads_this_month: leads_this_month[0]?.count || 0,
    followups_today: followups_today[0]?.count || 0,
    bikes_sold_total: bikes_sold_total[0]?.count || 0,
    best_selling_model: best_selling_model_rows[0] || null,
    salesperson_performance: salesperson_perf_rows,
  };
}

module.exports = { get };

