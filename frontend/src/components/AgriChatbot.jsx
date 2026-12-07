
import React, { useState } from "react";
import "./AgriChatbot.css";

function AgriChatbot({ mode = "floating" }) {
  const [isOpen, setIsOpen] = useState(mode === "page");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [messages, setMessages] = useState([
    {
      role: "model",
      text: "నమస్కారం! Welcome to AgriConnect. మీ వ్యవసాయ సందేహాలను అడగండి. Ask me your farming questions in Telugu or English."
    }
  ]);

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    const updatedMessages = [
      ...messages,
      { role: "user", text: userMessage }
    ];

    setMessages(updatedMessages);
    setMessage("");
    setLoading(true);
    setError("");

    try {
      const history = messages
        .slice(1)
        .map((item) => ({
          role: item.role,
          text: item.text
        }));

      const response = await fetch(
        "http://localhost:5000/api/chat/message",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            message: userMessage,
            history
          })
        }
      );

      const responseText = await response.text();

      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          "Invalid response from backend. Check your server."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "AI response failed."
        );
      }

      if (!data.reply) {
        throw new Error("AI returned an empty response.");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "model",
          text: data.reply
        }
      ]);

    } catch (err) {
      console.error("AgriConnect Chatbot Error:", err);

      setError(
        err.message === "Failed to fetch"
          ? "Backend connection failed. Check whether your server is running on port 5000 and verify CORS settings."
          : err.message
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`agri-chatbot ${mode === "page" ? "page-mode" : ""}`}>

      {mode === "floating" && (
        <button
          className="agri-chat-toggle"
          onClick={() => setIsOpen(!isOpen)}
          aria-label="Open AgriConnect chatbot"
        >
          {isOpen ? "✕" : "💬"}
        </button>
      )}

      {isOpen && (
        <div className="agri-chat-window">

          <div className="agri-chat-header">
            <div>
              <h3>🌱 AgriConnect AI</h3>
              <p>మీ వ్యవసాయ సహాయకుడు | Farming Assistant</p>
            </div>

            {mode === "floating" && (
              <button onClick={() => setIsOpen(false)}>
                ✕
              </button>
            )}
          </div>

          <div className="agri-chat-messages">

            {messages.map((item, index) => (
              <div
                key={index}
                className={`chat-message ${
                  item.role === "user"
                    ? "user-message"
                    : "bot-message"
                }`}
              >
                {item.text}
              </div>
            ))}

            {loading && (
              <div className="chat-message bot-message">
                Thinking... సమాధానం తయారు అవుతోంది...
              </div>
            )}

            {error && (
              <p className="chat-error">
                {error}
              </p>
            )}

          </div>

          <form
            className="agri-chat-input"
            onSubmit={sendMessage}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Ask in Telugu or English..."
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
            >
              {loading ? "Sending..." : "Send"}
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

export default AgriChatbot;
