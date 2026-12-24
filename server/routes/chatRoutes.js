const express = require("express");
const rateLimit = require("express-rate-limit");

const {
  sendMessage,
  getMessages,
} = require("../controllers/chatController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Limit chat messages to 5 requests every 10 seconds
const chatLimiter = rateLimit({
  windowMs: 10 * 1000,
  max: 5,
  message: {
    message: "Too many messages. Please wait before sending again.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// Send chat message
router.post("/:id/chat", protect, chatLimiter, sendMessage);

// Get recent chat messages
router.get("/:id/chat", getMessages);

console.log(
  "Chat routes registered:",
  router.stack.map(route => ({
    method: Object.keys(route.route.methods)[0],
    path: route.route.path
  }))
);

module.exports = router;