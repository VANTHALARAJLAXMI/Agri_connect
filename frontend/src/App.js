
import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate
} from "react-router-dom";

import CropRecommendation from "./pages/CropRecommendation";
import DiseaseDetection from "./pages/DiseaseDetection";
import AgriChatbot from "./components/AgriChatbot";
import AgriChatbotPage from "./pages/AgriChatbotPage";
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { LanguageProvider } from "./context/LanguageContext";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Earnings from "./pages/Earnings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

function App() {
  const [language, setLanguage] = useState("en");

  const text = {
    en: {
      crop: "Crop Recommendation",
      disease: "Disease Detection",
      assistant: "AI Assistant",
      language: "తెలుగు"
    },
    te: {
      crop: "పంటల సిఫార్సులు",
      disease: "పంట వ్యాధుల గుర్తింపు",
      assistant: "AI సహాయకుడు",
      language: "English"
    }
  };

  const t = text[language];

  return (
    <BrowserRouter>
      <div>
        <nav style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "15px",
          padding: "18px",
          backgroundColor: "#176b35"
        }}>
          <div style={{
            display: "flex",
            gap: "20px",
            flexWrap: "wrap"
          }}>
            <Link
              to="/crop-recommendation"
              style={{ color: "white", textDecoration: "none" }}
            >
              {t.crop}
            </Link>

            <Link
              to="/disease-detection"
              style={{ color: "white", textDecoration: "none" }}
            >
              {t.disease}
            </Link>

            <Link
              to="/ai-assistant"
              style={{ color: "white", textDecoration: "none" }}
            >
              {t.assistant}
            </Link>
          </div>

          <button
            onClick={() =>
              setLanguage(language === "en" ? "te" : "en")
            }
            style={{
              padding: "9px 16px",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer",
              fontWeight: "bold"
            }}
          >
            {t.language}
          </button>
        </nav>

        <Routes>
          <Route
            path="/"
            element={<Navigate to="/crop-recommendation" replace />}
          />

          <Route
            path="/crop-recommendation"
            element={<CropRecommendation language={language} />}
          />

          <Route
            path="/disease-detection"
            element={<DiseaseDetection language={language} />}
          />

          <Route
            path="/ai-assistant"
            element={<AgriChatbotPage language={language} />}
          />
        </Routes>

        <AgriChatbot
          mode="floating"
          language={language}
        />
      </div>
    </BrowserRouter>
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
