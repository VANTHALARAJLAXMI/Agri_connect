import React from "react";
import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "./PublicNavbar.css";

function PublicNavbar() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  return (
    <header className="public-nav">
      <Link to="/" className="public-nav-brand">
        <Sprout size={24} />
        <span>AgriConnect</span>
      </Link>

      <nav className="public-nav-links" aria-label={te ? "ప్రధాన నావిగేషన్" : "Main navigation"}>
        <Link to="/">{te ? "హోమ్" : "Home"}</Link>
        <Link to="/services">{te ? "సేవలు" : "Services"}</Link>
        <Link to="/marketplace">{te ? "మార్కెట్‌ప్లేస్" : "Marketplace"}</Link>
        <Link to="/about">{te ? "మా గురించి" : "About"}</Link>
      </nav>

      <div className="public-nav-actions">
        <div className="language-switch" role="group" aria-label="Choose language">
          <button
            type="button"
            className={!te ? "active" : ""}
            aria-pressed={!te}
            onClick={() => changeLanguage("en")}
          >
            EN
          </button>
          <button
            type="button"
            className={te ? "active" : ""}
            aria-pressed={te}
            onClick={() => changeLanguage("te")}
          >
            తెలుగు
          </button>
        </div>
        <Link to="/login" className="public-nav-login">
          {te ? "లాగిన్" : "Login"}
        </Link>
        <Link to="/admin/login" className="public-nav-login">
          {te ? "నిర్వాహకుడు" : "Admin"}
        </Link>
        <Link to="/officer/login" className="public-nav-login">
          {te ? "అధికారి లాగిన్" : "Officer login"}
        </Link>
        <Link to="/register" className="public-nav-join">
          {te ? "చేరండి" : "Join"}
        </Link>
      </div>
    </header>
  );
}

export default PublicNavbar;
