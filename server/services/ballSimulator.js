const { scoreOverPredictions } = require("./predictionScoring");
const {
  broadcastBall,
  broadcastWicketNotification,
} = require("./websocketService");
const { generateCommentary } = require("./commentaryService");
const { generateInningsSummary } = require("./inningsSummaryService");

const Match = require("../models/Match");
const Ball = require("../models/Ball");

const players = {
  batting: [
    "Rohit Sharma",
    "Virat Kohli",
    "KL Rahul",
    "Suryakumar Yadav",
    "Hardik Pandya",
  ],
  bowling: [
    "Pat Cummins",
    "Mitchell Starc",
    "Josh Hazlewood",
    "Adam Zampa",
  ],
};

const generateRuns = () => {
  const possibleRuns = [0, 1, 2, 3, 4, 6];

  return possibleRuns[
    Math.floor(Math.random() * possibleRuns.length)
  ];
};

// Create or restart the demo match
const initializeDemoMatch = async () => {
  let match = await Match.findOne({ matchId: "demo" });

  if (!match) {
    match = await Match.create({
      matchId: "demo",
      team1: {
        name: "India",
        shortName: "IND",
      },
      team2: {
        name: "Australia",
        shortName: "AUS",
      },
      status: "live",
      innings: 1,
      battingTeam: "India",
      bowlingTeam: "Australia",
      totalRuns: 0,
      wickets: 0,
      legalBalls: 0,
    });

    console.log("Demo match created successfully");
  } else if (match.status === "completed") {
    match.innings += 1;
    match.status = "live";
    match.totalRuns = 0;
    match.wickets = 0;
    match.legalBalls = 0;

    const previousBattingTeam = match.battingTeam;
    match.battingTeam = match.bowlingTeam;
    match.bowlingTeam = previousBattingTeam;

    await match.save();

    console.log("New demo innings started");
  }

  return match;
};

// Prevent overlapping simulator executions
let isGeneratingBall = false;

// Generate one delivery
const generateBall = async () => {
  if (isGeneratingBall) {
    console.log("Previous delivery is still processing. Skipping call.");
    return;
  }

  isGeneratingBall = true;

  try {
    const match = await Match.findOne({ matchId: "demo" });

    if (!match || match.status !== "live") {
      return;
    }

    // Get the last sequence number across ALL innings
    const lastBall = await Ball.findOne({
      matchId: "demo",
    }).sort({ seq: -1 });

    const nextSeq = lastBall ? lastBall.seq + 1 : 1;

    const runs = generateRuns();
    const wicket = Math.random() < 0.05;

    const over = Math.floor(match.legalBalls / 6);
    const ball = (match.legalBalls % 6) + 1;

    const batsman =
      players.batting[
        Math.floor(Math.random() * players.batting.length)
      ];

    const bowler =
      players.bowling[
        Math.floor(Math.random() * players.bowling.length)
      ];

    const newBall = await Ball.create({
      matchId: "demo",
      innings: match.innings,
      seq: nextSeq,
      over,
      ball,
      batsman,
      bowler,
      runs: wicket ? 0 : runs,
      wicket,
      legalDelivery: true,
      commentary: generateCommentary({
        runs: wicket ? 0 : runs,
        wicket,
        batsman,
        bowler,
        over,
        ball,
        totalRuns: match.totalRuns + (wicket ? 0 : runs),
        totalWickets: match.wickets + (wicket ? 1 : 0),
      }),
    });

    match.totalRuns += wicket ? 0 : runs;
    match.legalBalls += 1;

    if (wicket) {
      match.wickets += 1;
    }

    console.log(
      `Seq ${nextSeq}: ${over}.${ball} | ${runs} runs | Score ${match.totalRuns}/${match.wickets}`
    );

    // Broadcast the new delivery
    broadcastBall(newBall);

    // Broadcast an instant notification when a wicket falls
    if (wicket) {
      broadcastWicketNotification(newBall, match);
    }

    // Check whether the over has finished
    const overFinished =
      match.legalBalls % 6 === 0 ||
      match.wickets >= 10 ||
      match.legalBalls >= 120;

    // Score predictions when the over finishes
    if (overFinished) {
      await scoreOverPredictions(
        "demo",
        match.innings,
        over
      );
    }

    // Generate summary before resetting the completed innings
    if (match.wickets >= 10 || match.legalBalls >= 120) {
      await generateInningsSummary(match);

      const previousBattingTeam = match.battingTeam;

      match.innings += 1;
      match.totalRuns = 0;
      match.wickets = 0;
      match.legalBalls = 0;

      match.battingTeam = match.bowlingTeam;
      match.bowlingTeam = previousBattingTeam;

      console.log(`Starting innings ${match.innings}`);
    }

    await match.save();

    return newBall;
  } catch (error) {
    console.error("Ball simulation error:", error.message);
  } finally {
    isGeneratingBall = false;
  }
};

// Start continuous simulation
const startBallSimulator = async () => {
  await initializeDemoMatch();

  console.log("Live ball simulator started");

  const runNextBall = async () => {
    try {
      await generateBall();
    } catch (error) {
      console.error("Simulator error:", error.message);
    }

    setTimeout(runNextBall, 3000);
  };

  runNextBall();
};

module.exports = {
  initializeDemoMatch,
  generateBall,
  startBallSimulator,
};
