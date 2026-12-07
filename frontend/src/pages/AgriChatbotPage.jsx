
import React from "react";
import AgriChatbot from "../components/AgriChatbot";

function AgriChatbotPage({ language = "en" }) {
  const isTelugu = language === "te";

  return (
    <div style={{
      minHeight: "100vh",
      padding: "30px 15px",
      background: "var(--agri-background, #F5F7F5)",
      color: "var(--agri-ink, #24352A)"
    }}>
      <div style={{
        textAlign: "center",
        color: "var(--agri-dark-green, #14532D)"
      }}>
        <h1>
          {isTelugu
            ? "🌱 AgriConnect AI సహాయకుడు"
            : "🌱 AgriConnect AI Assistant"}
        </h1>

        <p>
          {isTelugu
            ? "మీ వ్యవసాయ సందేహాలను అడగండి."
            : "Ask your farming questions in English or Telugu."}
        </p>
      </div>

      <AgriChatbot
        mode="page"
        language={language}
      />
    </div>
  );
}

export default AgriChatbotPage;
