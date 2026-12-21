import { Radio } from "lucide-react";

function Scoreboard() {
  return (
    <section className="scoreboard">

      <div className="match-status">
        <Radio size={16} />
        LIVE MATCH
      </div>

      <h2>India vs Australia</h2>

      <div className="score">
        <div>
          <h3>🇮🇳 INDIA</h3>
          <h1>126/3</h1>
          <p>15.2 Overs</p>
        </div>

        <div className="vs">VS</div>

        <div>
          <h3>🇦🇺 AUSTRALIA</h3>
          <h1>Yet to bat</h1>
          <p>Second innings</p>
        </div>
      </div>

      <div className="run-rate">
        Current Run Rate: 8.21
      </div>

    </section>
  );
}

export default Scoreboard;