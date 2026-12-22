const express = require("express");
const router = express.Router();

const {
  getMatches,
  getMatchById,
  getMatchBalls,
} = require("../controllers/matchController");

// Get all matches
router.get("/", getMatches);

// Get match by ID
router.get("/:id", getMatchById);

// Get ball history
router.get("/:id/balls", getMatchBalls);

module.exports = router;