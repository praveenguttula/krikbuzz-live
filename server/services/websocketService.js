const WebSocket = require("ws");
const Ball = require("../models/Ball");

let wss;

// Store connected clients
const clients = new Map();

// Send a ball and update the client's last sequence
const sendBall = (ws, state, ball) => {
  if (ws.readyState !== WebSocket.OPEN) {
    return;
  }

  // Prevent duplicate or older deliveries
  if (ball.seq <= state.lastSentSeq) {
    return;
  }

  ws.send(
    JSON.stringify({
      type: "ball",
      ...ball.toObject(),
    })
  );

  state.lastSentSeq = ball.seq;
};

// Initialize WebSocket server
const initializeWebSocket = (server) => {
  wss = new WebSocket.Server({
    server,
    path: "/ws",
  });

  wss.on("connection", async (ws, req) => {
    let matchId;

    try {
      const url = new URL(req.url, "http://localhost");

      matchId = url.searchParams.get("matchId");
      const since = Number(url.searchParams.get("since") || 0);

      if (
        !matchId ||
        !Number.isSafeInteger(since) ||
        since < 0
      ) {
        ws.close(1008, "Invalid connection parameters");
        return;
      }

      // Create client state
      const state = {
        replaying: true,
        pending: [],
        lastSentSeq: since,
      };

      // Register client immediately
      if (!clients.has(matchId)) {
        clients.set(matchId, new Map());
      }

      clients.get(matchId).set(ws, state);

      console.log(`Fan connected to match: ${matchId}`);

      // Get missed balls in ascending sequence order
      const missedBalls = await Ball.find({
        matchId,
        seq: { $gt: since },
      }).sort({ seq: 1 });

      // Send historical balls first
      for (const ball of missedBalls) {
        sendBall(ws, state, ball);
      }

      // Send queued live balls after historical replay
      state.pending.sort((a, b) => a.seq - b.seq);

      for (const ball of state.pending) {
        sendBall(ws, state, ball);
      }

      // Clear replay queue
      state.pending = [];

      // Switch to live mode
      state.replaying = false;

      console.log(
        `Replay completed for ${matchId}. Last sequence: ${state.lastSentSeq}`
      );

      // Remove disconnected client
      ws.on("close", () => {
        const matchClients = clients.get(matchId);

        if (matchClients) {
          matchClients.delete(ws);

          if (matchClients.size === 0) {
            clients.delete(matchId);
          }
        }

        console.log(`Fan disconnected from match: ${matchId}`);
      });

    } catch (error) {
      console.error(
        "WebSocket connection error:",
        error.message
      );

      ws.close(1011, "Internal server error");
    }
  });

  console.log("WebSocket server initialized");
};

// Broadcast new ball to connected fans
const broadcastBall = (ball) => {
  const matchClients = clients.get(ball.matchId);

  if (!matchClients) {
    return;
  }

  matchClients.forEach((state, client) => {
    if (client.readyState !== WebSocket.OPEN) {
      return;
    }

    if (state.replaying) {
      state.pending.push(ball);
    } else {
      sendBall(client, state, ball);
    }
  });
};

// Broadcast wicket notification to connected fans
const broadcastWicketNotification = (ball, match) => {
  const matchClients = clients.get(ball.matchId);

  if (!matchClients) {
    return;
  }

  const notification = JSON.stringify({
    type: "wicket",
    matchId: ball.matchId,
    innings: ball.innings,
    batsman: ball.batsman,
    bowler: ball.bowler,
    wicketType: ball.wicketType || "Wicket",
    score: `${match.totalRuns}/${match.wickets}`,
    over: `${ball.over}.${ball.ball}`,
    message: `WICKET! ${ball.batsman} is OUT! ${ball.bowler} takes the wicket.`,
    timestamp: new Date(),
  });

  matchClients.forEach((state, client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(notification);
    }
  });

  console.log(`Wicket notification broadcast: ${ball.batsman}`);
};

// Broadcast new chat message to connected fans
const broadcastChatMessage = (message) => {
  const matchClients = clients.get(message.matchId);

  if (!matchClients) {
    return;
  }

  const chatData = JSON.stringify({
    type: "chat",
    ...message.toObject(),
  });

  matchClients.forEach((state, client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(chatData);
    }
  });
};

module.exports = {
  initializeWebSocket,
  broadcastBall,
  broadcastChatMessage,
  broadcastWicketNotification,
};