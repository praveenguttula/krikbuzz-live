import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, WS_BASE_URL } from "../services/api";

function BallFeed({ matchId }) {
  const [balls, setBalls] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const lastSeqRef = useRef(0);
  const ballsMapRef = useRef(new Map());

  useEffect(() => {
    let socket;
    let reconnectTimer;
    let reconnectDelay = 1000;
    let isActive = true;

    const updateBall = (ball) => {
      if (!Number.isSafeInteger(ball.seq)) return;

      ballsMapRef.current.set(ball.seq, ball);

      const sortedBalls = Array.from(ballsMapRef.current.values())
        .sort((a, b) => a.seq - b.seq);

      lastSeqRef.current = Math.max(
        lastSeqRef.current,
        ball.seq
      );

      setBalls(sortedBalls);
    };

    // Load historical deliveries
    const loadHistory = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/matches/${matchId}/balls?since=0`
        );

        if (!response.ok) {
          throw new Error("Unable to load ball history");
        }

        const data = await response.json();

        if (!isActive) return;

        data.balls.forEach(updateBall);

        setLoading(false);
      } catch (err) {
        console.error("Ball history error:", err);
        setError("Unable to load ball history.");
        setLoading(false);
      }
    };

    // Connect WebSocket
    const connectWebSocket = () => {
      if (!isActive) return;

      socket = new WebSocket(
        `${WS_BASE_URL}/ws?matchId=${matchId}&since=${lastSeqRef.current}`
      );

      socket.onopen = () => {
        console.log("Connected to live match WebSocket");
        setError("");
        reconnectDelay = 1000;
      };

      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data);

          if (message.type === "wicket") {
  setNotifications((previous) =>
    [message, ...previous]
      .filter((item) => item.innings === message.innings)
      .slice(0, 5)
  );
  return;
}   

          if (message.type !== "ball") return;

          updateBall(message);
        } catch (err) {
          console.error("Invalid WebSocket message:", err);
        }
      };

      socket.onerror = () => {
        setError("Live connection interrupted. Reconnecting...");
      };

      socket.onclose = () => {
        if (!isActive) return;

        setError("Disconnected. Reconnecting...");

        reconnectTimer = setTimeout(() => {
          reconnectDelay = Math.min(reconnectDelay * 2, 10000);
          connectWebSocket();
        }, reconnectDelay);
      };
    };

    const initialize = async () => {
      await loadHistory();

      if (isActive) {
        connectWebSocket();
      }
    };

    initialize();

    return () => {
      isActive = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        socket.close(1000, "Component unmounted");
      }

      ballsMapRef.current.clear();
      lastSeqRef.current = 0;
    };
  }, [matchId]);

  // Show only the latest innings
const currentInnings = Math.max(
  ...balls.map((ball) => ball.innings),
  1
);

const displayedBalls = balls
  .filter((ball) => ball.innings === currentInnings)
  .sort((a, b) => b.seq - a.seq)
  .slice(0, 30);

  useEffect(() => {
  setNotifications((previous) =>
    previous.filter(
      (notification) => notification.innings === currentInnings
    )
  );
}, [currentInnings]);
  return (
    <section className="ball-feed">

      {/* Wicket Notifications */}
      <div className="wicket-notifications" aria-live="polite">
        {notifications.length > 0 && (
          <>
            <h2>Wicket Alerts</h2>

            {notifications.map((notification, index) => (
              <div
                className="wicket-alert"
                key={`${notification.innings}-${notification.over}-${notification.ball}-${index}`}
              >
                <h3>🔴 WICKET!</h3>
                <p>{notification.message}</p>
                <p>
                  <strong>Batsman:</strong> {notification.batsman}
                </p>
                <p>
                  <strong>Bowler:</strong> {notification.bowler}
                </p>
                <p>
                  <strong>Score:</strong> {notification.score}
                </p>
                <small>Over: {notification.over}</small>
              </div>
            ))}
          </>
        )}
      </div>

      <h2>🏏 Ball-by-Ball Commentary</h2>

      {loading && <p>Loading deliveries...</p>}

      {error && <p className="error-message">{error}</p>}

      {!loading && balls.length === 0 && (
        <p className="ball-empty">Waiting for deliveries...</p>
      )}

      <div className="innings-feed">

  <h3 className="innings-heading">
    Innings {currentInnings}
  </h3>

  <div className="ball-list">
    {displayedBalls.map((ball) => (
      <div
        className="ball-item"
        key={`${ball.innings}-${ball.seq}`}
      >
        <span className="ball-number">
          {ball.over}.{ball.ball}
        </span>

        <span
          className={
            ball.wicket ? "ball-runs wicket" : "ball-runs"
          }
        >
          {ball.wicket ? "W" : ball.runs}
        </span>

        <span className="ball-commentary">
          {ball.commentary}
        </span>
      </div>
    ))}
  </div>

</div>
    </section>
  );
}

export default BallFeed;    