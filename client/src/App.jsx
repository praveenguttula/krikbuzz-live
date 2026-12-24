import { useEffect, useState } from "react";
import Header from "./components/Header";
import Scoreboard from "./components/Scoreboard";
import BallFeed from "./components/BallFeed";
import FanChat from "./components/FanChat";
import AskMatch from "./components/AskMatch";
import "./App.css";
import Login from "./components/Login";
import Prediction from "./components/Prediction";
import { API_BASE_URL } from "./services/api";
function App() {
  const [match, setMatch] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [user, setUser] = useState(() => {
  const savedUser = localStorage.getItem("user");
  return savedUser ? JSON.parse(savedUser) : null;
});

const [showLogin, setShowLogin] = useState(false);

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  setUser(null);
};

  useEffect(() => {
    const fetchScoreboard = async () => {
      try {
        const response = await fetch(
  `${API_BASE_URL}/api/matches/demo`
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

    {/* Header */}
    <Header
      user={user}
      onLoginClick={() => setShowLogin(true)}
      onLogout={handleLogout}
    />

    {/* Login popup */}
    {showLogin && (
      <Login
        onLogin={setUser}
        onClose={() => setShowLogin(false)}
      />
    )}

    {/* Main dashboard */}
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

          <FanChat matchId={match.matchId} />

          <AskMatch matchId={match.matchId} />

          <Prediction
  matchId={match.matchId}
  match={match}
/>
        </>
      )}
    </main>
  </div>
);
}

export default App;