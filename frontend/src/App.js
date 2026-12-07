<<<<<<< Updated upstream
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
=======
>>>>>>> Stashed changes

import React, { useState } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from "react-router-dom";

import Weather from "./pages/weather.jsx";
import { translations } from "./language";

function Home({ language }) {
  const t = translations[language];

  return (
<<<<<<< Updated upstream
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
=======
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>🌾 AgriConnect</h1>
      <h2>{t.homeTitle}</h2>
      <p>{t.welcome}</p>

      <Link to="/weather">
        🌦️ {t.weather}
      </Link>
    </div>
>>>>>>> Stashed changes
  );
}

function App() {
  const [language, setLanguage] = useState("en");

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <>
              <div style={{ padding: "15px", textAlign: "right" }}>
                <button onClick={() => setLanguage("en")}>
                  English
                </button>

                <button
                  onClick={() => setLanguage("te")}
                  style={{ marginLeft: "8px" }}
                >
                  తెలుగు
                </button>
              </div>

              <Home language={language} />
            </>
          }
        />

        <Route
          path="/weather"
          element={
            <Weather
              language={language}
              setLanguage={setLanguage}
            />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
