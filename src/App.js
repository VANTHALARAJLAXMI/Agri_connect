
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
    <div style={{ padding: "40px", fontFamily: "Arial" }}>
      <h1>🌾 AgriConnect</h1>
      <h2>{t.homeTitle}</h2>
      <p>{t.welcome}</p>

      <Link to="/weather">
        🌦️ {t.weather}
      </Link>
    </div>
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
