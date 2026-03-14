const { validationResult } = require("express-validator");
const Sales = require("../models/Sales");

async function listSales(_req, res, next) {
  try {
    const sales = await Sales.list();
    return res.json({ sales });
  } catch (e) {
    return next(e);
  }
}

async function convertLeadToSale(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const sale = await Sales.convertFromLead(Number(req.body.lead_id), {
      sold_by: req.user.user_id,
      delivery_date: req.body.delivery_date,
    });

    if (sale === "ALREADY_SOLD") return res.status(409).json({ error: "Lead already converted to a sale" });
    if (!sale) return res.status(404).json({ error: "Lead not found" });
    return res.status(201).json({ sale });
  } catch (e) {
    return next(e);
  }
}

module.exports = { convertLeadToSale, listSales };

