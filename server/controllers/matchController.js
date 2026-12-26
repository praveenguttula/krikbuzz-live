const Match = require("../models/Match");
const Ball = require("../models/Ball");

// Get all matches
const getMatches = async (req, res) => {
  try {
    const matches = await Match.find().lean();

    return res.status(200).json({ matches });
  } catch (error) {
    console.error("Get matches error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch matches",
    });
  }
};

// Get one match with scoreboard statistics
const getMatchById = async (req, res) => {
  try {
    const match = await Match.findOne({
      matchId: req.params.id,
    }).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    // Calculate overs using legal deliveries only
    const overs = `${Math.floor(match.legalBalls / 6)}.${match.legalBalls % 6}`;

    // Calculate current run rate
    const runRate =
      match.legalBalls > 0
        ? Number(
            (match.totalRuns / (match.legalBalls / 6)).toFixed(2)
          )
        : 0;

    return res.status(200).json({
      match: {
        ...match,
        scoreboard: {
          runs: match.totalRuns,
          wickets: match.wickets,
          overs,
          legalBalls: match.legalBalls,
          runRate,
          innings: match.innings,
          battingTeam: match.battingTeam,
          bowlingTeam: match.bowlingTeam,
          status: match.status,
        },
      },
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

    const matchId = req.params.id;

    // Find the latest innings
    const latestBall = await Ball.findOne({ matchId })
      .sort({ seq: -1 })
      .select("innings")
      .lean();

    if (!latestBall) {
      return res.status(200).json({ balls: [] });
    }

    // Fetch deliveries from the latest innings only
    const balls = await Ball.find({
      matchId,
      innings: latestBall.innings,
      seq: { $gt: since },
    })
      .sort({ seq: 1 })
      .limit(500)
      .lean();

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