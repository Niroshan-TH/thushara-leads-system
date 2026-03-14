const { validationResult } = require("express-validator");
const Followup = require("../models/Followup");

async function addFollowup(req, res, next) {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ error: "Invalid input", details: errors.array() });

    const followup = await Followup.create(
      {
        lead_id: Number(req.body.lead_id),
        followup_date: req.body.followup_date,
        notes: req.body.notes,
      },
      req.user.user_id,
    );
    return res.status(201).json({ followup });
  } catch (e) {
    return next(e);
  }
}

async function listToday(_req, res, next) {
  try {
    const rows = await Followup.listToday();
    return res.json({ followups: rows });
  } catch (e) {
    return next(e);
  }
}

async function listOverdue(_req, res, next) {
  try {
    const rows = await Followup.listOverdue();
    return res.json({ followups: rows });
  } catch (e) {
    return next(e);
  }
}

module.exports = { addFollowup, listToday, listOverdue };

