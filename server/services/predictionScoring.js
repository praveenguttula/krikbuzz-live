const Prediction = require("../models/Prediction");
const Ball = require("../models/Ball");

// Convert actual runs into a bucket
const getActualBucket = (runs) => {
  if (runs <= 5) return "0-5";
  if (runs <= 10) return "6-10";
  return "11+";
};

// Calculate prediction points
const calculatePoints = (predicted, actual) => {
  if (predicted === actual) {
    return 10;
  }

  const buckets = ["0-5", "6-10", "11+"];

  const predictedIndex = buckets.indexOf(predicted);
  const actualIndex = buckets.indexOf(actual);

  if (Math.abs(predictedIndex - actualIndex) === 1) {
    return 3;
  }

  return 0;
};

// Score predictions after an over finishes
const scoreOverPredictions = async (matchId, innings, over) => {
  try {
    const balls = await Ball.find({
      matchId,
      innings,
      over,
    });

    const actualRuns = balls.reduce(
      (total, ball) => total + ball.runs + ball.extras,
      0
    );

    const actualBucket = getActualBucket(actualRuns);

    const predictions = await Prediction.find({
      matchId,
      innings,
      over,
      scored: false,
    });

    for (const prediction of predictions) {
      prediction.points = calculatePoints(
        prediction.bucket,
        actualBucket
      );

      prediction.scored = true;

      await prediction.save();
    }

    console.log(
      `Scored innings ${innings}, over ${over}: ${actualRuns} runs`
    );

  } catch (error) {
    console.error("Prediction scoring error:", error.message);
  }
};

module.exports = {
  scoreOverPredictions,
};