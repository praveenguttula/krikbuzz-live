const { broadcastChatMessage } = require("../services/websocketService");
const { moderateMessage } = require("../services/aiModeration");
const ChatMessage = require("../models/ChatMessage");
const User = require("../models/User");

// Send a chat message
const sendMessage = async (req, res) => {
  try {
    const matchId = req.params.id;
    const userId = req.user.id;
    const { text } = req.body;

    // Validate message
    if (!text || typeof text !== "string" || !text.trim()) {
      return res.status(400).json({
        message: "Message cannot be empty",
      });
    }

    if (text.trim().length > 300) {
      return res.status(400).json({
        message: "Message cannot exceed 300 characters",
      });
    }

    // AI moderation check
const moderation = await moderateMessage(text.trim());

if (moderation.flagged) {
  return res.status(422).json({
    message: "Your message was blocked by AI moderation.",
    categories: moderation.categories,
  });
}

    // Find user
    const user = await User.findById(userId).select("name");

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Save message
    const chatMessage = await ChatMessage.create({
      matchId,
      userId,
      userName: user.name,
      text: text.trim(),
    });


    // Broadcast the message to connected fans
broadcastChatMessage(chatMessage);

    return res.status(201).json({
      message: "Chat message sent successfully",
      chatMessage,
    });

  } catch (error) {
    console.error("Chat error:", error.message);

    return res.status(500).json({
      message: "Unable to send chat message",
    });
  }
};

// Get recent chat messages
const getMessages = async (req, res) => {
  try {
    const matchId = req.params.id;

    const messages = await ChatMessage.find({ matchId })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      matchId,
      messages: messages.reverse(),
    });

  } catch (error) {
    console.error("Get chat error:", error.message);

    return res.status(500).json({
      message: "Unable to fetch chat messages",
    });
  }
};

module.exports = {
  sendMessage,
  getMessages,
};