import { useEffect, useState } from "react";
import Header from "./components/Header";
import Scoreboard from "./components/Scoreboard";
import BallFeed from "./components/BallFeed";
import "./App.css";

function App() {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchScoreboard = async () => {
      try {
        const response = await fetch(
          "http://localhost:5000/api/matches/demo"
        );

        if (!response.ok) {
          throw new Error("Unable to fetch live scoreboard");
        }

        const data = await response.json();
        setMatch(data.match);
        setError("");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchScoreboard();

    const interval = setInterval(fetchScoreboard, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="app">
      <Header />

      <main className="main-container">
        {loading && <p>Loading live scoreboard...</p>}

        {error && <p className="error-message">{error}</p>}

        {match && (
          <>
            <Scoreboard
              match={match}
              scoreboard={match.scoreboard}
            />

            <BallFeed matchId={match.matchId} />
          </>
        )}
      </main>
    </div>
  );
}

export default App;