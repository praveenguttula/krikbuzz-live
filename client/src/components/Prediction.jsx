import { useEffect, useState } from "react";
import { API_BASE_URL } from "../services/api";

function Prediction({ matchId, match }) {
  const [bucket, setBucket] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [predictionStatus, setPredictionStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(true);

  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);

  const [myPrediction, setMyPrediction] = useState(null);

  const token = localStorage.getItem("token");

  // Fetch prediction status
  const fetchPredictionStatus = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/matches/${matchId}/prediction-status`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to fetch prediction status");
      }

      setPredictionStatus(data);
    } catch (error) {
      console.error("Prediction status error:", error.message);
      setPredictionStatus(null);
    } finally {
      setStatusLoading(false);
    }
  };

  // Fetch logged-in user's prediction
  const fetchMyPrediction = async () => {
    if (!token) {
      setMyPrediction(null);
      return;
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/matches/${matchId}/predictions/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to check prediction");
      }

      setMyPrediction(data);
    } catch (error) {
      console.error("My prediction error:", error.message);
    }
  };

  // Fetch leaderboard
  const fetchLeaderboard = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/matches/${matchId}/leaderboard`
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load leaderboard");
      }

      setLeaderboard(data.leaderboard || []);
    } catch (error) {
      console.error("Leaderboard error:", error.message);
    } finally {
      setLeaderboardLoading(false);
    }
  };

  // Poll prediction status, user prediction and leaderboard
  useEffect(() => {
    fetchPredictionStatus();
    fetchMyPrediction();
    fetchLeaderboard();

    const statusInterval = setInterval(() => {
      fetchPredictionStatus();
      fetchMyPrediction();
    }, 3000);

    const leaderboardInterval = setInterval(fetchLeaderboard, 5000);

    return () => {
      clearInterval(statusInterval);
      clearInterval(leaderboardInterval);
    };
  }, [matchId]);

  // Submit prediction
  const submitPrediction = async () => {
    if (!bucket) {
      setMessage("Please select a prediction bucket.");
      return;
    }

    if (!token) {
      setMessage("Please login before submitting a prediction.");
      return;
    }

    if (!predictionStatus?.predictionOpen) {
      setMessage("Predictions are currently closed.");
      return;
    }

    if (hasPredicted) {
      setMessage("You have already predicted for this over.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/matches/${matchId}/predictions`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            innings: predictionStatus.innings,
            over: predictionStatus.targetOver,
            bucket,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Prediction failed");
      }

      setMessage("Prediction submitted successfully!");
      setBucket("");

      await fetchMyPrediction();
      await fetchLeaderboard();
    } catch (error) {
      setMessage(error.message);
      await fetchPredictionStatus();
      await fetchMyPrediction();
    } finally {
      setLoading(false);
    }
  };

  const predictionOpen = predictionStatus?.predictionOpen === true;

  const hasPredicted =
    myPrediction?.hasPredicted === true &&
    myPrediction?.innings === predictionStatus?.innings &&
    myPrediction?.targetOver === predictionStatus?.targetOver;

  return (
    <section className="prediction-section">
      <h2>🏏 Over Prediction</h2>

      {statusLoading ? (
        <p>Loading prediction status...</p>
      ) : predictionStatus ? (
        <>
          <p>
            Predict the total runs in innings {predictionStatus.innings},
            over {predictionStatus.targetOver}.
          </p>

          <p>
            {predictionOpen ? (
              <span className="prediction-open">
                🟢 Predictions Open
              </span>
            ) : (
              <span className="prediction-closed">
                🔴 Predictions Closed
              </span>
            )}
          </p>

          <div className="prediction-options">
            {["0-5", "6-10", "11+"].map((option) => (
              <button
                key={option}
                type="button"
                className={bucket === option ? "selected" : ""}
                onClick={() => setBucket(option)}
                disabled={!predictionOpen || loading || hasPredicted}
              >
                {option} Runs
              </button>
            ))}
          </div>

          <button
            className="prediction-submit"
            type="button"
            onClick={submitPrediction}
            disabled={
              loading ||
              !bucket ||
              !predictionOpen ||
              !token ||
              hasPredicted
            }
          >
            {loading
              ? "Submitting..."
              : hasPredicted
                ? "Prediction Submitted ✓"
                : "Submit Prediction"}
          </button>

          {hasPredicted && (
            <p className="prediction-message">
              You have already predicted for this over.
              Your selection: {myPrediction.prediction.bucket} Runs
            </p>
          )}
        </>
      ) : (
        <p>Unable to load prediction status. Please try again.</p>
      )}

      {message && (
        <p className="prediction-message" aria-live="polite">
          {message}
        </p>
      )}

      <div className="leaderboard-section">
        <h2>🏆 Live Leaderboard</h2>

        {leaderboardLoading ? (
          <p>Loading leaderboard...</p>
        ) : leaderboard.length === 0 ? (
          <p>No predictions yet. Be the first!</p>
        ) : (
          <div className="leaderboard-list">
            {leaderboard.map((player, index) => (
              <div className="leaderboard-item" key={player.userId}>
                <span>#{index + 1}</span>
                <strong>{player.name}</strong>
                <span>{player.totalPoints} Points</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default Prediction;
