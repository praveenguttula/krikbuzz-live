const Match = require("../models/Match");
const Ball = require("../models/Ball");

// Get all matches
const getMatches = async (req, res) => {
  try {
    const matches = await Match.find();

    return res.status(200).json({
      matches,
    });
  } catch (error) {
    console.error("Get matches error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch matches",
    });
  }
};

// Get one match by ID
const getMatchById = async (req, res) => {
  try {
    const match = await Match.findOne({
      matchId: req.params.id,
    });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    return res.status(200).json({
      match,
    });
  } catch (error) {
    console.error("Get match error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch match",
    });
  }
};

// Get ball history
const getMatchBalls = async (req, res) => {
  try {
    const since = Number(req.query.since || 0);

    if (!Number.isSafeInteger(since) || since < 0) {
      return res.status(400).json({
        message: "Invalid sequence number",
      });
    }

    const balls = await Ball.find({
      matchId: req.params.id,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .limit(500);

    return res.status(200).json({
      balls,
    });
  } catch (error) {
    console.error("Get balls error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch ball history",
    });
  }
};

module.exports = {
  getMatches,
  getMatchById,
  getMatchBalls,
};