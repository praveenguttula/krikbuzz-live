require("dotenv").config();

const express = require("express");
const cors = require("cors");
const http = require("http");

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const matchRoutes = require("./routes/matchRoutes");
const predictionRoutes = require("./routes/predictionRoutes");

const { startBallSimulator } = require("./services/ballSimulator");
const { initializeWebSocket } = require("./services/websocketService");

const chatRoutes = require("./routes/chatRoutes");

console.log("Chat routes module loaded successfully");

const askRoutes = require("./routes/askRoutes");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

app.use("/api/matches", askRoutes);

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// Authentication APIs
app.use("/api/auth", authRoutes);

// Match APIs
app.use("/api/matches", matchRoutes);

// Prediction APIs
app.use("/api/matches", predictionRoutes);

// Chat APIs
app.use("/api/matches", chatRoutes);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT, async () => {
            console.log(`Krikbuzz Live server running on port ${PORT}`);

            initializeWebSocket(server);

            await startBallSimulator();
        });

    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();