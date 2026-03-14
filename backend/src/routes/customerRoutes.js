const express = require("express");
const { body, query } = require("express-validator");
const { requireAuth } = require("../middleware/authMiddleware");
const { listCustomers, createCustomer } = require("../controllers/customerController");

const router = express.Router();

router.get(
  "/",
  requireAuth,
  query("q").optional().isString().trim(),
  listCustomers,
);

router.post(
  "/",
  requireAuth,
  body("name").isString().trim().notEmpty(),
  body("nic").optional({ nullable: true }).isString().trim(),
  body("phone").optional({ nullable: true }).isString().trim(),
  body("address").optional({ nullable: true }).isString(),
  body("city").optional({ nullable: true }).isString().trim(),
  createCustomer,
);

module.exports = router;

