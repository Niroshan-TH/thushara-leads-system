const { query } = require("../utils/db");

async function findById(customerId) {
  const rows = await query("SELECT * FROM customers WHERE customer_id = ? LIMIT 1", [customerId]);
  return rows[0] || null;
}

async function search(q) {
  const like = `%${q}%`;
  // small showroom system: simple search by name/phone/nic
  return query(
    `SELECT customer_id, name, nic, phone, address, city, created_at, updated_at
     FROM customers
     WHERE (? = '')
        OR name LIKE ?
        OR phone LIKE ?
        OR nic LIKE ?
     ORDER BY customer_id DESC
     LIMIT 50`,
    [q, like, like, like],
  );
}

async function create({ name, nic, phone, address, city }) {
  const result = await query(
    "INSERT INTO customers (name, nic, phone, address, city) VALUES (?,?,?,?,?)",
    [name, nic || null, phone || null, address || null, city || null],
  );
  return findById(result.insertId);
}

module.exports = { findById, search, create };

