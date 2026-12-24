const User = require("../models/User");

const Prediction = require("../models/Prediction");
const Match = require("../models/Match");

// Submit a prediction
const submitPrediction = async (req, res) => {
  try {
    const { innings, over, bucket } = req.body;
    const matchId = req.params.id;
    const userId = req.user.id;

    // Validate prediction details
    if (
      !Number.isInteger(innings) ||
      innings < 1 ||
      !Number.isInteger(over) ||
      over < 0 ||
      !["0-5", "6-10", "11+"].includes(bucket)
    ) {
      return res.status(400).json({
        message: "Invalid prediction details",
      });
    }

    // Find match
    const match = await Match.findOne({ matchId });

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    // Check duplicate prediction FIRST
    const existingPrediction = await Prediction.findOne({
      matchId,
      innings,
      over,
      userId,
    });

    if (existingPrediction) {
      return res.status(409).json({
        message: "You have already predicted for this over",
      });
    }

    // Check match status
    if (match.status !== "live") {
      return res.status(400).json({
        message: "Match is not live",
      });
    }

    // Check innings
    if (innings !== match.innings) {
      return res.status(400).json({
        message: "Prediction innings does not match current innings",
      });
    }

    // Calculate the upcoming over
   const targetOver = Math.ceil(match.legalBalls / 6);

    // Check prediction over
    if (over !== targetOver) {
      return res.status(400).json({
        message: `Predictions are currently open for over ${targetOver}`,
      });
    }

    // Save prediction
    const prediction = await Prediction.create({
      matchId,
      userId,
      innings,
      over,
      bucket,
    });

    return res.status(201).json({
      message: "Prediction submitted successfully",
      prediction,
    });

  } catch (error) {
    // Handle duplicate database entries
    if (error.code === 11000) {
      return res.status(409).json({
        message: "You have already predicted for this over",
      });
    }

    console.error("Prediction error:", error.message);

    return res.status(500).json({
      message: "Unable to submit prediction",
    });
  }
};

// Get current prediction status
const getPredictionStatus = async (req, res) => {
  try {
    const matchId = req.params.id;

    const match = await Match.findOne({ matchId }).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const currentOver = Math.floor(match.legalBalls / 6);
    const targetOver = Math.ceil(match.legalBalls / 6);

    const predictionOpen = match.status === "live";

    return res.status(200).json({
      matchId,
      innings: match.innings,
      currentOver,
      targetOver,
      predictionOpen,
      message: predictionOpen
        ? `Predictions are open for over ${targetOver}`
        : "Predictions are currently closed",
    });

  } catch (error) {
    console.error("Prediction status error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch prediction status",
    });
  }
};


// Check whether the logged-in user has predicted for the current over
const getMyPrediction = async (req, res) => {
  try {
    const matchId = req.params.id;
    const userId = req.user.id;

    const match = await Match.findOne({ matchId }).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    const targetOver = Math.ceil(match.legalBalls / 6);

    const prediction = await Prediction.findOne({
      matchId,
      userId,
      innings: match.innings,
      over: targetOver,
    }).lean();

    return res.status(200).json({
      matchId,
      innings: match.innings,
      targetOver,
      hasPredicted: Boolean(prediction),
      prediction: prediction || null,
    });

  } catch (error) {
    console.error("My prediction error:", error.message);

    return res.status(500).json({
      message: "Unable to check your prediction",
    });
  }
};

// Get match leaderboard
const getLeaderboard = async (req, res) => {
  try {
    const matchId = req.params.id;

    const leaderboard = await Prediction.aggregate([
      {
        $match: { matchId }
      },
      {
        $group: {
          _id: "$userId",
          totalPoints: { $sum: "$points" },
          totalPredictions: { $sum: 1 },
          correctPredictions: {
            $sum: {
              $cond: [{ $eq: ["$points", 10] }, 1, 0]
            }
          }
        }
      },
      {
        $sort: {
          totalPoints: -1,
          correctPredictions: -1
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "user"
        }
      },
      {
        $unwind: "$user"
      },
      {
        $project: {
          _id: 0,
          userId: "$_id",
          name: "$user.name",
          totalPoints: 1,
          totalPredictions: 1,
          correctPredictions: 1
        }
      }
    ]);

    return res.status(200).json({
      matchId,
      leaderboard
    });

  } catch (error) {
    console.error("Leaderboard error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch leaderboard"
    });
  }
};

module.exports = {
  submitPrediction,
  getLeaderboard,
  getPredictionStatus,
  getMyPrediction,
};