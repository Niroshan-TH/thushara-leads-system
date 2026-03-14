const express = require("express");
const { requireAuth } = require("../middleware/authMiddleware");
const { listBikeModels } = require("../controllers/bikeModelController");

const router = express.Router();

router.get("/", requireAuth, listBikeModels);

module.exports = router;

