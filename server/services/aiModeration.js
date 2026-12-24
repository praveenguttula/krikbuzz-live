const OpenAI = require("openai");

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Check whether a chat message is inappropriate
const moderateMessage = async (text) => {
  try {
    const response = await openai.moderations.create({
      model: "omni-moderation-latest",
      input: text,
    });

    const result = response.results[0];

    return {
      flagged: result.flagged,
      categories: result.categories,
    };

  } catch (error) {
    console.error("AI moderation error:", error.message);

    // Fail closed: do not accept messages if moderation is unavailable
    throw new Error("AI moderation service unavailable");
  }
};

module.exports = {
  moderateMessage,
};