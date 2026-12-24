const express = require("express");

const {
  submitPrediction,
  getLeaderboard,
  getPredictionStatus,
  getMyPrediction,
} = require("../controllers/predictionController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Submit prediction (login required)
router.post("/:id/predictions", protect, submitPrediction);

// Get match leaderboard
router.get("/:id/leaderboard", getLeaderboard);

// Get prediction status
router.get("/:id/prediction-status", getPredictionStatus);

router.get("/:id/predictions/me", protect, getMyPrediction);

module.exports = router;