const express = require("express");
const { body, query, param } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const {
  listLeads,
  createLead,
  getLead,
  updateLead,
  updateLeadStatus,
  saveLeadExchange,
} = require("../controllers/leadController");

const router = express.Router();

router.get(
  "/",
  requireAuth,
  query("status").optional().isString().trim(),
  query("source").optional().isString().trim(),
  query("salesperson").optional().isInt(),
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
  query("q").optional().isString().trim(),
  query("payment_type").optional().isString().trim(),
  query("bike_model_id").optional().isInt(),
  query("color_preference").optional().isString().trim(),
  listLeads,
);

router.post(
  "/",
  requireAuth,
  body("customer").isObject(),
  body("customer.name").isString().trim().notEmpty(),
  body("customer.nic").optional({ nullable: true }).isString().trim(),
  body("customer.phone").optional({ nullable: true }).isString().trim(),
  body("customer.address").optional({ nullable: true }).isString(),
  body("customer.city").optional({ nullable: true }).isString().trim(),
  body("bike_model_id").isInt(),
  body("color_preference").optional({ nullable: true }).isString().trim(),
  body("inquiry_source").isIn(["walk_in", "phone", "whatsapp", "facebook", "referral", "other"]),
  body("payment_type").isIn(["cash", "lease", "personal_loan", "bike_exchange"]),
  body("loan_amount").optional({ nullable: true }).isDecimal(),
  body("down_payment").optional({ nullable: true }).isDecimal(),
  body("assigned_salesperson").isInt(),
  body("next_followup_date").optional({ nullable: true }).isISO8601(),
  body("notes").optional({ nullable: true }).isString(),
  body("exchange_bike").optional().isObject(),
  createLead,
);

router.get("/:id", requireAuth, param("id").isInt(), getLead);

router.put(
  "/:id",
  requireAuth,
  param("id").isInt(),
  body("bike_model_id").optional().isInt(),
  body("color_preference").optional({ nullable: true }).isString().trim(),
  body("inquiry_source").optional().isIn(["walk_in", "phone", "whatsapp", "facebook", "referral", "other"]),
  body("payment_type").optional().isIn(["cash", "lease", "personal_loan", "bike_exchange"]),
  body("loan_amount").optional({ nullable: true }).isDecimal(),
  body("down_payment").optional({ nullable: true }).isDecimal(),
  body("assigned_salesperson").optional().isInt(),
  body("next_followup_date").optional({ nullable: true }).isISO8601(),
  body("notes").optional({ nullable: true }).isString(),
  updateLead,
);

router.put(
  "/:id/status",
  requireAuth,
  param("id").isInt(),
  body("status").isIn(["new_inquiry", "contacted", "follow_up", "negotiation", "booked", "sold", "lost"]),
  updateLeadStatus,
);

router.put(
  "/:id/exchange",
  requireAuth,
  param("id").isInt(),
  body("exchange_bike").isObject(),
  saveLeadExchange,
);

module.exports = router;

