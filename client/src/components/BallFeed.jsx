import { useEffect, useRef, useState } from "react";
import { WS_BASE_URL } from "../services/api";

function BallFeed({ matchId }) {
  const [balls, setBalls] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const lastSeqRef = useRef(0);

  useEffect(() => {
    let socket;
    let reconnectTimer;
    let reconnectDelay = 1000;
    let isActive = true;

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

          // Handle wicket notifications
          if (message.type === "wicket") {
            setNotifications((previous) =>
              [message, ...previous].slice(0, 5)
            );

            return;
          }

          // Handle live ball deliveries
          if (
            message.type !== "ball" ||
            !Number.isSafeInteger(message.seq) ||
            message.seq <= lastSeqRef.current
          ) {
            return;
          }

          lastSeqRef.current = message.seq;

          setBalls((previousBalls) =>
            [...previousBalls, message].slice(-30)
          );

          setLoading(false);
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

    connectWebSocket();

    return () => {
      isActive = false;
      clearTimeout(reconnectTimer);

      if (socket) {
        if (socket.readyState === WebSocket.CONNECTING) {
          socket.onopen = () => {
            socket.close(1000, "Component unmounted");
          };
        } else if (socket.readyState === WebSocket.OPEN) {
          socket.close(1000, "Component unmounted");
        }
      }
    };
  }, [matchId]);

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

                <small>
                  Over: {notification.over}
                </small>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Ball Commentary */}
      <h2>🏏 Ball-by-Ball Commentary</h2>

      {loading && (
        <p className="ball-loading">Loading deliveries...</p>
      )}

      {error && (
        <p className="error-message">{error}</p>
      )}

      {!loading && balls.length === 0 && (
        <p className="ball-empty">Waiting for deliveries...</p>
      )}

      <div className="ball-list">
        {[...balls].reverse().map((ball) => (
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
    </section>
  );
}

export default BallFeed;