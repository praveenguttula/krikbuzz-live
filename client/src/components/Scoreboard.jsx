import { Radio } from "lucide-react";

function Scoreboard({ match, scoreboard }) {
  if (!match || !scoreboard) {
    return <p>Scoreboard unavailable.</p>;
  }

  const isIndiaBatting = match.battingTeam === "India";

  const battingTeam = isIndiaBatting ? match.team1 : match.team2;
  const bowlingTeam = isIndiaBatting ? match.team2 : match.team1;

  const battingFlag = isIndiaBatting ? "🇮🇳" : "🇦🇺";
  const bowlingFlag = isIndiaBatting ? "🇦🇺" : "🇮🇳";

  return (
    <section className="scoreboard">

      <div className="match-status">
        <Radio size={16} />
        {scoreboard.status === "live" ? "LIVE MATCH" : scoreboard.status.toUpperCase()}
      </div>

      <h2>{match.team1.name} vs {match.team2.name}</h2>

      <div className="score">

        <div>
          <h3>{battingFlag} {battingTeam.shortName}</h3>
          <h1>{scoreboard.runs}/{scoreboard.wickets}</h1>
          <p>{scoreboard.overs} Overs</p>
        </div>

        <div className="vs">VS</div>

        <div>
          <h3>{bowlingFlag} {bowlingTeam.shortName}</h3>
          <h1>Bowling</h1>
          <p>Innings {scoreboard.innings}</p>
        </div>

      </div>

      <div className="run-rate">
        Current Run Rate: {scoreboard.runRate.toFixed(2)}
      </div>

    </section>
  );
}

export default Scoreboard;