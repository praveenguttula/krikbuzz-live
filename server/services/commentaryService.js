const generateCommentary = ({
  runs,
  wicket,
  batsman,
  bowler,
  over,
  ball,
  totalRuns,
  totalWickets,
}) => {
  const delivery = `${over}.${ball}`;

  if (wicket) {
    const messages = [
      `OUT! ${bowler} gets the better of ${batsman}. A big moment in the match!`,
      `WICKET! ${batsman} departs. ${bowler} delivers an important breakthrough.`,
      `Gone! ${bowler} strikes and the batting side loses another wicket.`,
    ];

    return messages[Math.floor(Math.random() * messages.length)];
  }

  if (runs === 6) {
    return `SIX! ${batsman} launches ${bowler} over the boundary. What a hit!`;
  }

  if (runs === 4) {
    return `FOUR! Beautiful batting from ${batsman}. The ball races to the boundary.`;
  }

  if (runs === 0) {
    return `${delivery}: Dot ball! ${bowler} keeps ${batsman} quiet.`;
  }

  if (runs === 1) {
    return `${batsman} takes a quick single. The score moves to ${totalRuns}/${totalWickets}.`;
  }

  if (runs === 2) {
    return `Good running! ${batsman} collects two runs against ${bowler}.`;
  }

  if (runs === 3) {
    return `Excellent running between the wickets! Three runs added.`;
  }

  return `${batsman} scores ${runs} runs off ${bowler}.`;
};

module.exports = { generateCommentary };