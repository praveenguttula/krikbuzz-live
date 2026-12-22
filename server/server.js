require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");

const { protect, adminOnly } = require("./middleware/authMiddleware");

const { startBallSimulator } = require("./services/ballSimulator");

const matchRoutes = require("./routes/matchRoutes");

const http = require("http");
const { initializeWebSocket } = require("./services/websocketService");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Health API
app.get("/api/health", (req, res) => {
    res.status(200).json({
        status: "ok"
    });
});

// Authentication APIs
app.use("/api/auth", authRoutes);

//Match APIs
app.use("/api/matches", matchRoutes);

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

// Protected route - logged-in users only
app.get("/api/auth/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Authentication successful",
        user: req.user
    });
});

// Admin-only test route
app.get("/api/auth/admin-test", protect, adminOnly, (req, res) => {
    res.status(200).json({
        message: "Welcome Admin"
    });
});




startServer();