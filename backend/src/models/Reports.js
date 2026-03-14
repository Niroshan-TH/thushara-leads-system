const { query } = require("../utils/db");

async function leadsBySource() {
  return query(
    `SELECT inquiry_source, COUNT(*) AS count
     FROM leads
     GROUP BY inquiry_source
     ORDER BY count DESC`,
  );
}

async function leadsByModel() {
  return query(
    `SELECT bm.model_name, COUNT(*) AS count
     FROM leads l
     JOIN bike_models bm ON bm.bike_model_id = l.bike_model_id
     GROUP BY bm.model_name
     ORDER BY count DESC`,
  );
}

async function salesMonthly(year) {
  return query(
    `SELECT
       MONTH(created_at) AS month,
       COUNT(*) AS count
     FROM sales
     WHERE YEAR(created_at) = ?
     GROUP BY MONTH(created_at)
     ORDER BY month ASC`,
    [year],
  );
}

module.exports = { leadsBySource, leadsByModel, salesMonthly };

