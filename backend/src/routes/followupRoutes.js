const express = require("express");
const { body, query } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { addFollowup, listToday, listOverdue } = require("../controllers/followupController");

const router = express.Router();

router.post(
  "/",
  requireAuth,
  body("lead_id").isInt(),
  body("followup_date").isISO8601(),
  body("notes").optional({ nullable: true }).isString(),
  addFollowup,
);

router.get("/today", requireAuth, listToday);
router.get("/overdue", requireAuth, listOverdue);

router.get(
  "/",
  requireAuth,
  query("from").optional().isISO8601(),
  query("to").optional().isISO8601(),
  query("status").optional().isIn(["pending", "completed", "cancelled"]),
  listToday,
);

module.exports = router;

