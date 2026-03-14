const express = require("express");
const { body } = require("express-validator");
const { login, me } = require("../controllers/authController");
const { requireAuth } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/login",
  body("username").isString().trim().notEmpty(),
  body("password").isString().notEmpty(),
  login,
);

router.get("/me", requireAuth, me);

module.exports = router;

