const express = require("express");
const router = express.Router();

const {
  getMatches,
  getMatchById,
  getMatchBalls,
} = require("../controllers/matchController");

const { protect, adminOnly } = require("../middleware/authMiddleware");
const { generateBall } = require("../services/ballSimulator");

// Get all matches
router.get("/", getMatches);

// Admin-only manual ball simulation
router.post("/:id/simulate", protect, adminOnly, async (req, res) => {
  try {
    if (req.params.id !== "demo") {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const ball = await generateBall();

    if (!ball) {
      return res.status(500).json({
        message: "Unable to generate ball",
      });
    }

    res.status(201).json({
      message: "Ball simulated successfully",
      ball,
    });
  } catch (error) {
    console.error("Manual simulation error:", error.message);

    res.status(500).json({
      message: "Simulation failed",
    });
  }
});

// Get match by ID
router.get("/:id", getMatchById);

// Get ball history
router.get("/:id/balls", getMatchBalls);

module.exports = router;