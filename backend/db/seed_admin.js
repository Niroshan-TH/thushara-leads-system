/* Seed a default admin user: username=admin, password=abc@123 */
require("dotenv").config();

const { getPool } = require("../src/config/db");
const User = require("../src/models/User");

async function main() {
  const pool = getPool();
  try {
    const existing = await User.findByUsername("admin");
    if (existing) {
      // eslint-disable-next-line no-console
      console.log("Admin user already exists. Nothing to do.");
      await pool.end();
      return;
    }

    const user = await User.create({
      username: "admin",
      name: "System Administrator",
      email: null,
      phone: null,
      role: "admin",
      password: "abc@123",
      status: "active",
    });

    // eslint-disable-next-line no-console
    console.log("Admin user created:", {
      user_id: user.user_id,
      username: user.username,
      role: user.role,
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Error seeding admin user:", err);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

main();

