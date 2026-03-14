const express = require("express");
const { query } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { leadsBySource, leadsByModel, salesMonthly } = require("../controllers/reportController");

const router = express.Router();

router.get("/leads-by-source", requireAuth, leadsBySource);
router.get("/leads-by-model", requireAuth, leadsByModel);
router.get(
  "/sales-monthly",
  requireAuth,
  query("year").optional().isInt({ min: 2000, max: 2100 }),
  salesMonthly,
);

module.exports = router;

