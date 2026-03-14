const { validationResult } = require("express-validator");
const Customer = require("../models/Customer");

async function listCustomers(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const q = req.query.q || "";
    const customers = await Customer.search(q);
    return res.json({ customers });
  } catch (e) {
    return next(e);
  }
}

async function createCustomer(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const customer = await Customer.create(req.body);
    return res.status(201).json({ customer });
  } catch (e) {
    if (e && e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Customer NIC already exists" });
    return next(e);
  }
}

module.exports = { listCustomers, createCustomer };

