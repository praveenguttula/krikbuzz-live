const mongoose = require("mongoose");

const ballSchema = new mongoose.Schema(
  {
    matchId: {
      type: String,
      required: true,
      index: true,
    },

    innings: {
      type: Number,
      required: true,
    },

    seq: {
      type: Number,
      required: true,
    },

    over: {
      type: Number,
      required: true,
    },

    ball: {
      type: Number,
      required: true,
    },

    batsman: {
      type: String,
      required: true,
    },

    bowler: {
      type: String,
      required: true,
    },

    runs: {
      type: Number,
      default: 0,
    },

    extras: {
      type: Number,
      default: 0,
    },

    extraType: {
      type: String,
      enum: ["wide", "no-ball", "bye", "leg-bye", null],
      default: null,
    },

    wicket: {
      type: Boolean,
      default: false,
    },

    wicketType: {
      type: String,
      default: null,
    },

    legalDelivery: {
      type: Boolean,
      default: true,
    },

    commentary: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

// Prevent duplicate sequence numbers within an innings
ballSchema.index(
  { matchId: 1, innings: 1, seq: 1 },
  { unique: true }
);

module.exports = mongoose.model("Ball", ballSchema);