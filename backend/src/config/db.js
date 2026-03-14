const mysql = require("mysql2/promise");

let pool;

/**
 * Use Railway MySQL env vars when present (MYSQLHOST, MYSQLUSER, etc.),
 * otherwise fall back to DB_HOST, DB_USER, etc. for local dev.
 */
function getPool() {
  if (pool) return pool;
  const host = process.env.MYSQLHOST || process.env.DB_HOST;
  const port = Number(process.env.MYSQLPORT || process.env.DB_PORT || 3306);
  const user = process.env.MYSQLUSER || process.env.DB_USER;
  const password = process.env.MYSQLPASSWORD || process.env.DB_PASSWORD;
  const database = process.env.MYSQL_DATABASE || process.env.DB_NAME;

  pool = mysql.createPool({
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: "Z",
    dateStrings: false,
  });
  return pool;
}

module.exports = { getPool };

