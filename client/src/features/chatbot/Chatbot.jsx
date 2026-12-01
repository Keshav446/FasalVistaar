
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "./Chatbot.css";

const API_URL = import.meta.env.VITE_API_URL;

// Clean unwanted HTML break tags coming from AI responses
const formatAIResponse = (text) => {
  return text
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>\s*<p>/gi, "\n\n")
    .replace(/<p>/gi, "")
    .replace(/<\/p>/gi, "");
};

function Chatbot() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "Namaste! 🙏 Main FasalVistaar AI Assistant hoon. Aap mujhse kheti, fasal, mitti, fertilizers aur irrigation se jude koi bhi sawal pooch sakte hain.",
    },
  ]);

  const [loading, setLoading] = useState(false);

  const sendMessage = async (e) => {
    e.preventDefault();

    const userMessage = message.trim();

    if (!userMessage || loading) return;

    const updatedMessages = [
      ...messages,
      { role: "user", text: userMessage },
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);

    try {
      const history = updatedMessages
        .slice(1, -1)
        .map(({ role, text }) => ({ role, text }));

      const response = await fetch(
        `${API_URL}/api/chatbot/message`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            message: userMessage,
            history,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to get AI response"
        );
      }

      setMessages((prev) => [
        ...prev,
        { role: "model", text: result.reply },
      ]);
    } catch (error) {
      console.error("Chat error:", error);

      setMessages((prev) => [
        ...prev,
        {
          role: "model",
          text: "Maaf kijiye, abhi AI se response nahi mil pa raha hai. Kripya thodi der baad dobara try karein.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="chatbot-page">
        <div className="chatbot-container">

          <div className="chatbot-header">
            <div>
              <span className="chatbot-status">
                ● AI ASSISTANT
              </span>

              <h1>FasalVistaar Expert</h1>

              <p>
                Your personal farming assistant.
                Ask anything about agriculture.
              </p>
            </div>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, index) => (
              <div
                key={index}
                className={
                  msg.role === "user"
                    ? "user-message"
                    : "bot-message"
                }
              >
                {msg.role === "model" ? (
                  <div className="markdown-content">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {formatAIResponse(msg.text)}
                    </ReactMarkdown>
                  </div>
                ) : (
                  msg.text
                )}
              </div>
            ))}

            {loading && (
              <div className="bot-message">
                FasalVistaar AI is thinking...
              </div>
            )}
          </div>

          <form
            className="chatbot-input-area"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              placeholder="Apna farming question yahan likhein..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={!message.trim() || loading}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>

        </div>
      </main>

      <Footer />
    </>
  );
}

export default Chatbot;
