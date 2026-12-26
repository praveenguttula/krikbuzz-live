const Match = require("../models/Match");
const Ball = require("../models/Ball");

// Ask questions about the live match
const askMatch = async (req, res) => {
  try {
    const { question } = req.body;
    const matchId = req.params.id;

    // Validate question
    if (!question || typeof question !== "string" || !question.trim()) {
      return res.status(400).json({
        message: "Please enter a valid question",
      });
    }

    if (question.length > 300) {
      return res.status(400).json({
        message: "Question cannot exceed 300 characters",
      });
    }

    // Get match information
    const match = await Match.findOne({ matchId }).lean();

    if (!match) {
      return res.status(404).json({
        message: "Match not found",
      });
    }

    // Get current innings balls only
    const balls = await Ball.find({
      matchId,
      innings: match.innings,
    })
      .sort({ seq: -1 })
      .lean();

    // Calculate current innings statistics
    const totalRuns = balls.reduce(
      (total, ball) => total + ball.runs + ball.extras,
      0
    );

    const totalWickets = balls.filter(
      (ball) => ball.wicket
    ).length;

    const legalBalls = balls.filter(
      (ball) => ball.legalDelivery
    ).length;

    const overs = `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

    const runRate =
      legalBalls > 0
        ? (totalRuns / (legalBalls / 6)).toFixed(2)
        : "0.00";

    const normalizedQuestion = question.toLowerCase().trim();

let answer = "";

// Current score
if (
  normalizedQuestion.includes("current score") ||
  normalizedQuestion.includes("score") ||
  normalizedQuestion.includes("what is the score")
) {
  answer = `The current score is ${totalRuns}/${totalWickets} in ${overs} overs.`;
}

// Run rate
else if (
  normalizedQuestion.includes("run rate") ||
  normalizedQuestion.includes("scoring rate")
) {
  answer = `The current run rate is ${runRate} runs per over.`;
}

// Wickets
else if (normalizedQuestion.includes("wicket")) {
  answer = `${totalWickets} wickets have fallen in innings ${match.innings}.`;
}

// Runs
else if (normalizedQuestion.includes("run")) {
  answer = `The batting team has scored ${totalRuns} runs in innings ${match.innings}.`;
}

// Batting team
else if (
  normalizedQuestion.includes("batting team") ||
  normalizedQuestion.includes("who is batting") ||
  normalizedQuestion.includes("which team is batting")
) {
  answer = `The current batting team is ${match.battingTeam || "not available"}.`;
}

// Bowling team
else if (
  normalizedQuestion.includes("bowling team") ||
  normalizedQuestion.includes("who is bowling") ||
  normalizedQuestion.includes("which team is bowling")
) {
  answer = `The current bowling team is ${match.bowlingTeam || "not available"}.`;
}

// Overs
else if (
  normalizedQuestion.includes("over") ||
  normalizedQuestion.includes("ball")
) {
  answer = `The team has faced ${legalBalls} legal deliveries (${overs} overs) in innings ${match.innings}.`;
}

// Unknown question
else {
  answer = "I don't have enough verified match data to answer that question.";
}

    return res.status(200).json({
      answer,
      source: "database",
      aiEnabled: false,
    });

  } catch (error) {
    console.error("Ask match error:", error.message);

    return res.status(500).json({
      message: "Unable to answer your question",
    });
  }
};

module.exports = {
  askMatch,
};