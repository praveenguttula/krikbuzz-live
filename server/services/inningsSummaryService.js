const Ball = require("../models/Ball");
const InningsSummary = require("../models/InningsSummary");

const generateInningsSummary = async (match) => {
  try {
    // Get all deliveries from the completed innings
    const balls = await Ball.find({
      matchId: match.matchId,
      innings: match.innings,
    })
      .sort({ seq: 1 })
      .lean();

    if (balls.length === 0) {
      console.log("No balls found for innings summary");
      return null;
    }

    // Calculate runs scored by each batter
    const batterStats = {};

    balls.forEach((delivery) => {
      if (!batterStats[delivery.batsman]) {
        batterStats[delivery.batsman] = 0;
      }

      batterStats[delivery.batsman] +=
        delivery.runs + delivery.extras;
    });

    const topBatter = Object.entries(batterStats)
      .sort((a, b) => b[1] - a[1])[0];

    // Calculate wickets taken by each bowler
    const bowlerStats = {};

    balls.forEach((delivery) => {
      if (!bowlerStats[delivery.bowler]) {
        bowlerStats[delivery.bowler] = 0;
      }

      if (delivery.wicket) {
        bowlerStats[delivery.bowler] += 1;
      }
    });

    const bestBowler = Object.entries(bowlerStats)
      .sort((a, b) => b[1] - a[1])[0];

    // Find a key moment from the innings
    const keyMoment =
      balls.find((delivery) => delivery.wicket) ||
      balls.find((delivery) => delivery.runs === 6) ||
      balls.find((delivery) => delivery.runs === 4);

    let keyMomentText = "The innings featured steady scoring throughout.";

    if (keyMoment) {
      if (keyMoment.wicket) {
        keyMomentText =
          `WICKET! ${keyMoment.batsman} was dismissed by ${keyMoment.bowler}.`;
      } else if (keyMoment.runs === 6) {
        keyMomentText =
          `SIX! ${keyMoment.batsman} hit a maximum in the innings.`;
      } else if (keyMoment.runs === 4) {
        keyMomentText =
          `FOUR! ${keyMoment.batsman} found the boundary.`;
      }
    }

    const legalBalls = match.legalBalls || 0;

    const overs =
      `${Math.floor(legalBalls / 6)}.${legalBalls % 6}`;

    const summary = await InningsSummary.findOneAndUpdate(
      {
        matchId: match.matchId,
        innings: match.innings,
      },
      {
        matchId: match.matchId,
        innings: match.innings,
        battingTeam: match.battingTeam,
        bowlingTeam: match.bowlingTeam,
        totalRuns: match.totalRuns,
        wickets: match.wickets,
        overs,
        highlights: [
          {
            title: "Top Batter",
            description: `${topBatter[0]} scored ${topBatter[1]} runs.`,
          },
          {
            title: "Best Bowler",
            description: bestBowler[1] > 0
              ? `${bestBowler[0]} took ${bestBowler[1]} wickets.`
              : "No wickets were recorded by the bowlers.",
          },
          {
            title: "Key Moment",
            description: keyMomentText,
          },
        ],
      },
      {
  returnDocument: "after",
  upsert: true,
  runValidators: true,
}
    );

    console.log(
      `Innings ${match.innings} summary generated successfully`
    );

    return summary;
  } catch (error) {
    console.error("Innings summary error:", error.message);
    return null;
  }
};

module.exports = { generateInningsSummary };