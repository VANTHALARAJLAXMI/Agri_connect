

import React, { useState } from "react";
import Market from "./Market/Market";
import Schemes from "./Market/Schemes";
import { translations } from "./language";
import "./App.css";

function App() {
  const [language, setLanguage] = useState("en");
  const [activePage, setActivePage] = useState("market");

  const t = translations[language];

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-top">
          <h1>🌾 {t.appName}</h1>

          <div className="language-buttons">
            <button
              className={language === "en" ? "active" : ""}
              onClick={() => setLanguage("en")}
            >
              English
            </button>

            <button
              className={language === "te" ? "active" : ""}
              onClick={() => setLanguage("te")}
            >
              తెలుగు
            </button>
          </div>
        </div>

        <h2>{t.welcome}</h2>
        <p>{t.subtitle}</p>
      </header>

      <nav className="main-nav">
        <button onClick={() => setActivePage("market")}>
          {t.market}
        </button>

        <button onClick={() => setActivePage("schemes")}>
          {t.schemes}
        </button>
      </nav>

      <main>
        {activePage === "market" && (
          <Market language={language} />
        )}

        {activePage === "schemes" && (
          <Schemes language={language} />
        )}
      </main>
    </div>
  );
}

export default App;
