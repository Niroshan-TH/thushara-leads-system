const { validationResult } = require("express-validator");
const User = require("../models/User");

async function listUsers(_req, res, next) {
  try {
    const users = await User.list();
    return res.json({ users });
  } catch (e) {
    return next(e);
  }
}

async function createUser(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const user = await User.create(req.body);
    return res.status(201).json({ user });
  } catch (e) {
    // likely duplicate username
    if (e && e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Username already exists" });
    return next(e);
  }
}

module.exports = { listUsers, createUser };

