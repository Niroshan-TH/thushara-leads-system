const bcrypt = require("bcrypt");
const { query } = require("../utils/db");

async function findByUsername(username) {
  const rows = await query("SELECT * FROM users WHERE username = ? LIMIT 1", [username]);
  return rows[0] || null;
}

async function findById(userId) {
  const rows = await query("SELECT * FROM users WHERE user_id = ? LIMIT 1", [userId]);
  return rows[0] || null;
}

async function list() {
  return query(
    "SELECT user_id, username, name, email, phone, role, status, created_at, updated_at FROM users ORDER BY user_id DESC",
  );
}

async function create({ username, name, email, phone, role, password, status }) {
  const password_hash = await bcrypt.hash(password, 10);
  const result = await query(
    "INSERT INTO users (username, name, email, phone, role, password_hash, status) VALUES (?,?,?,?,?,?,?)",
    [username, name, email || null, phone || null, role || "salesperson", password_hash, status || "active"],
  );
  return findById(result.insertId);
}

module.exports = { findByUsername, findById, list, create };

