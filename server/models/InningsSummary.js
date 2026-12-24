const mongoose = require("mongoose");

const inningsSummarySchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
    },

    innings: {
      type: Number,
      required: true,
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
      required: true,
    },

    wickets: {
      type: Number,
      required: true,
    },

    overs: {
      type: String,
      required: true,
    },

    highlights: [
      {
        title: String,
        description: String,
      },
    ],
  },
  {
    timestamps: true,
  }
);

inningsSummarySchema.index(
  { matchId: 1, innings: 1 },
  { unique: true }
);

module.exports = mongoose.model(
  "InningsSummary",
  inningsSummarySchema
);