const { query } = require("../utils/db");

async function listActive() {
  return query(
    "SELECT bike_model_id, model_name, brand, category FROM bike_models WHERE status = 'active' ORDER BY model_name ASC",
  );
}

module.exports = { listActive };

