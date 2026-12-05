
import React from "react";
import { useLanguage } from "../context/LanguageContext";

function Navbar() {
  const { language, changeLanguage } = useLanguage();

  return (
    <nav className="agri-navbar">
      <div className="agri-brand">
        🌱 AgriConnect
      </div>

      <div className="language-switch">
        <button
          className={language === "en" ? "active" : ""}
          onClick={() => changeLanguage("en")}
        >
          English
        </button>

        <button
          className={language === "te" ? "active" : ""}
          onClick={() => changeLanguage("te")}
        >
          తెలుగు
        </button>
      </div>
    </nav>
  );
}

export default Navbar;
