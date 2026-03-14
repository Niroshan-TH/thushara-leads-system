const express = require("express");
const { body } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { convertLeadToSale, listSales } = require("../controllers/salesController");

const router = express.Router();

router.get("/", requireAuth, listSales);

router.post(
  "/convert",
  requireAuth,
  body("lead_id").isInt(),
  body("delivery_date").optional({ nullable: true }).isISO8601(),
  convertLeadToSale,
);

module.exports = router;

