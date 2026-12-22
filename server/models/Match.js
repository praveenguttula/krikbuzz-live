const mongoose = require("mongoose");

const matchSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      unique: true,
      default: "demo",
    },

    team1: {
      name: {
        type: String,
        required: true,
      },
      shortName: {
        type: String,
        required: true,
      },
    },

    team2: {
      name: {
        type: String,
        required: true,
      },
      shortName: {
        type: String,
        required: true,
      },
    },

    status: {
      type: String,
      enum: ["upcoming", "live", "completed"],
      default: "live",
    },

    innings: {
      type: Number,
      default: 1,
    },

    battingTeam: {
      type: String,
      required: true,
    },

    bowlingTeam: {
      type: String,
      required: true,
    },

    totalRuns: {
      type: Number,
      default: 0,
    },

    wickets: {
      type: Number,
      default: 0,
    },

    legalBalls: {
      type: Number,
      default: 0,
    },

    target: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Match", matchSchema);