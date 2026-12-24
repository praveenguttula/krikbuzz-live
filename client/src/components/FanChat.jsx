import { useEffect, useRef, useState } from "react";
import { API_BASE_URL, WS_BASE_URL } from "../services/api";

function FanChat({ matchId }) {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);

  // Get JWT token from localStorage
  const token = localStorage.getItem("token");

  // Fetch previous chat messages
  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/matches/${matchId}/chat`
        );

        if (!response.ok) {
          throw new Error("Unable to load chat messages");
        }

        const data = await response.json();
        setMessages(data.messages || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, [matchId]);

  // Connect to WebSocket for real-time chat
useEffect(() => {
  let socket;
  let reconnectTimer;
  let reconnectDelay = 1000;
  let isActive = true;

  const connectWebSocket = () => {
    if (!isActive) return;

    socket = new WebSocket(
      `${WS_BASE_URL}/ws?matchId=${matchId}&since=0`
    );

    socketRef.current = socket;

    socket.onopen = () => {
      console.log("Fan chat WebSocket connected");

      setError("");
      reconnectDelay = 1000;
    };

    socket.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        if (message.type === "chat") {
          setMessages((prev) => {
            if (prev.some((item) => item._id === message._id)) {
              return prev;
            }

            return [...prev, message];
          });
        }
      } catch (err) {
        console.error("Chat message error:", err);
      }
    };

    socket.onerror = () => {
      if (isActive) {
        setError("Chat connection error");
      }
    };

    socket.onclose = () => {
      if (!isActive) return;

      console.log("Fan chat disconnected. Reconnecting...");

      setError("Reconnecting to chat...");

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

    socketRef.current = null;
  };
}, [matchId]);

  // Automatically scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages]);

  // Send chat message
  const sendMessage = async (event) => {
    event.preventDefault();

    if (!text.trim()) return;

    if (!token) {
      setError("Please login to send messages.");
      return;
    }

    setSending(true);
    setError("");

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/matches/${matchId}/chat`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            text: text.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to send chat message"
        );
      }

      setText("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="fan-chat">
      <div className="fan-chat-header">
        <h2>💬 Fan Chat</h2>
        <span>Live Discussion</span>
      </div>

      <div className="chat-messages">
        {loading && <p>Loading messages...</p>}

        {!loading && messages.length === 0 && (
          <p>No messages yet. Start the discussion!</p>
        )}

        {messages.map((message) => (
          <div className="chat-message" key={message._id}>
            <strong>{message.userName}</strong>

            <p>{message.text}</p>

            <small>
              {new Date(message.createdAt).toLocaleTimeString()}
            </small>
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {error && <p className="error-message">{error}</p>}

      <form className="chat-input-area" onSubmit={sendMessage}>
        <input
          type="text"
          placeholder="Share your thoughts..."
          value={text}
          maxLength={300}
          onChange={(event) => setText(event.target.value)}
        />

        <button type="submit" disabled={sending || !text.trim()}>
          {sending ? "Sending..." : "Send"}
        </button>
      </form>
    </section>
  );
}

export default FanChat;