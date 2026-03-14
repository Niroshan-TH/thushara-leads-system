const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");
const User = require("../models/User");

function sanitizeUser(u) {
  if (!u) return null;
  // never return password hash
  const { password_hash, ...rest } = u;
  return rest;
}

async function login(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const { username, password } = req.body;
    const user = await User.findByUsername(username);
    if (!user || user.status !== "active") return res.status(401).json({ error: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(401).json({ error: "Invalid credentials" });

    const token = jwt.sign(
      { user_id: user.user_id, username: user.username, name: user.name, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || "7d" },
    );

    return res.json({ token, user: sanitizeUser(user) });
  } catch (e) {
    return next(e);
  }
}

async function me(req, res) {
  return res.json({ user: req.user });
}

module.exports = { login, me };

