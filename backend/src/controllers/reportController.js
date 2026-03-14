const { validationResult } = require("express-validator");
const Reports = require("../models/Reports");

async function leadsBySource(_req, res, next) {
  try {
    const rows = await Reports.leadsBySource();
    return res.json({ rows });
  } catch (e) {
    return next(e);
  }
}

async function leadsByModel(_req, res, next) {
  try {
    const rows = await Reports.leadsByModel();
    return res.json({ rows });
  } catch (e) {
    return next(e);
  }
}

async function salesMonthly(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const year = req.query.year ? Number(req.query.year) : new Date().getUTCFullYear();
    const rows = await Reports.salesMonthly(year);
    return res.json({ year, rows });
  } catch (e) {
    return next(e);
  }
}

module.exports = { leadsBySource, leadsByModel, salesMonthly };

