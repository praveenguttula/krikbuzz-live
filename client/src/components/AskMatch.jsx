import { useState } from "react";
import { API_BASE_URL } from "../services/api";

function AskMatch({ matchId }) {
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const suggestions = [
    "What is the current score in runs?",
    "How many wickets have fallen?",
    "What is the current run rate?",
    "How many overs completed?",
    "Who is the current batting team?",
    "Who is the current bowling team?",
  ];

  const askQuestion = async (selectedQuestion) => {
    const finalQuestion = (selectedQuestion || question).trim();

    if (!finalQuestion) return;

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login to use Ask the Match.");
      return;
    }

    setLoading(true);
    setError("");
    setAnswer("");
    setQuestion(finalQuestion);

    try {
      const response = await fetch(
       `${API_BASE_URL}/api/matches/${matchId}/ask`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            question: finalQuestion,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to get an answer");
      }

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="ask-match">
      <div className="ask-match-header">
        <h2>🤖 Ask the Match</h2>
        <span>Cricket Assistant</span>
      </div>

      <p className="ask-description">
        Ask questions about the ongoing match and get answers from verified match data.
      </p>

      <div className="suggested-questions">
        {suggestions.map((item) => (
          <button
            key={item}
            type="button"
            disabled={loading}
            onClick={() => askQuestion(item)}
          >
            {item}
          </button>
        ))}
      </div>

      <form
        className="ask-input-area"
        onSubmit={(event) => {
          event.preventDefault();
          askQuestion();
        }}
      >
        <input
          type="text"
          placeholder="Ask something about this match..."
          value={question}
          maxLength={300}
          onChange={(event) => setQuestion(event.target.value)}
        />

        <button type="submit" disabled={loading || !question.trim()}>
          {loading ? "Thinking..." : "Ask"}
        </button>
      </form>

      {error && <p className="error-message">{error}</p>}

      {answer && (
        <div className="ask-answer">
          <strong>Match Assistant</strong>
          <p>{answer}</p>
          <small>Source: Verified match database</small>
        </div>
      )}
    </section>
  );
}

export default AskMatch;