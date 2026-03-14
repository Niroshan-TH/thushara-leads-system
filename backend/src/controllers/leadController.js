const { validationResult } = require("express-validator");
const Lead = require("../models/Lead");
const ExchangeBike = require("../models/ExchangeBike");

async function listLeads(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const leads = await Lead.list({
      status: req.query.status,
      source: req.query.source,
      salesperson: req.query.salesperson,
      from: req.query.from,
      to: req.query.to,
      q: req.query.q,
      payment_type: req.query.payment_type,
      bike_model_id: req.query.bike_model_id,
      color_preference: req.query.color_preference,
    });
    return res.json({ leads });
  } catch (e) {
    return next(e);
  }
}

async function createLead(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const lead = await Lead.create(req.body, req.user.user_id);
    return res.status(201).json({ lead });
  } catch (e) {
    if (e && e.code === "ER_DUP_ENTRY") return res.status(409).json({ error: "Duplicate entry" });
    return next(e);
  }
}

async function getLead(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const lead = await Lead.getById(Number(req.params.id));
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    return res.json({ lead });
  } catch (e) {
    return next(e);
  }
}

async function updateLead(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const lead = await Lead.update(Number(req.params.id), req.body, req.user.user_id);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    return res.json({ lead });
  } catch (e) {
    return next(e);
  }
}

async function updateLeadStatus(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const lead = await Lead.update(Number(req.params.id), { status: req.body.status }, req.user.user_id);
    if (!lead) return res.status(404).json({ error: "Lead not found" });
    return res.json({ lead });
  } catch (e) {
    return next(e);
  }
}

async function saveLeadExchange(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const leadId = Number(req.params.id);
    const lead = await Lead.getById(leadId);
    if (!lead) return res.status(404).json({ error: "Lead not found" });

    const exchange_bike = await ExchangeBike.upsert(leadId, req.body.exchange_bike);
    const updated = await Lead.getById(leadId);
    return res.json({ lead: updated, exchange_bike });
  } catch (e) {
    return next(e);
  }
}

module.exports = { listLeads, createLead, getLead, updateLead, updateLeadStatus, saveLeadExchange };

