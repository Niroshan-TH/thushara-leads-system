const express = require("express");
const { body } = require("express-validator");
const { requireAuth, requireRole } = require("../middleware/authMiddleware");
const { listUsers, createUser } = require("../controllers/userController");

const router = express.Router();

router.get("/", requireAuth, requireRole(["admin", "manager"]), listUsers);

router.post(
  "/",
  requireAuth,
  requireRole(["admin"]),
  body("username").isString().trim().isLength({ min: 3 }),
  body("name").isString().trim().notEmpty(),
  body("role").optional().isIn(["admin", "manager", "salesperson"]),
  body("password").isString().isLength({ min: 6 }),
  body("email").optional({ nullable: true }).isEmail(),
  body("phone").optional({ nullable: true }).isString().trim(),
  body("status").optional().isIn(["active", "inactive"]),
  createUser,
);

module.exports = router;

