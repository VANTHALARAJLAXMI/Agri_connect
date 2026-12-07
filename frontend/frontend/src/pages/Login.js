import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sprout,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Tractor,
  ShieldCheck
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const users = JSON.parse(localStorage.getItem("agriUsers") || "[]");

    const user = users.find(
      (item) =>
        item.email.toLowerCase() === formData.email.toLowerCase() &&
        item.password === formData.password
    );

    if (!user) {
      setError(
        te
          ? "చెల్లని ఈమెయిల్ లేదా పాస్‌వర్డ్. దయచేసి మళ్లీ ప్రయత్నించండి."
          : "Invalid email or password. Please try again."
      );
      return;
    }

    const loginUser = {
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      village: user.village
    };

    if (rememberMe) {
      localStorage.setItem("agriCurrentUser", JSON.stringify(loginUser));
    } else {
      sessionStorage.setItem("agriCurrentUser", JSON.stringify(loginUser));
    }

    navigate("/dashboard");
  };

  return (
    <div className="login-page">

      {/* LEFT PANEL */}
      <div className="login-left">

        <div className="login-brand">
          <Sprout size={32} />
          <span>AgriConnect</span>
        </div>

        <div className="login-welcome">

          <span className="login-tag">
            <Tractor size={17} />
            {te
              ? "మీ వ్యవసాయ ప్రయాణం ఇక్కడ ప్రారంభమవుతుంది"
              : "YOUR FARMING JOURNEY STARTS HERE"}
          </span>

          <h1>
            {te ? "తిరిగి స్వాగతం," : "Welcome Back,"}
            <br />
            <span>{te ? "రైతు!" : "Farmer!"}</span>
          </h1>

          <p>
            {te
              ? "మీ AgriConnect ఖాతాలోకి లాగిన్ అయి మెరుగైన వ్యవసాయ అవకాశాలను అన్వేషించండి."
              : "Login to your AgriConnect account and explore smarter agricultural opportunities."}
          </p>

          <div className="login-benefits">
            <div>
              <ShieldCheck />
              {te ? "సురక్షిత రైతు ప్రవేశం" : "Secure Farmer Access"}
            </div>

            <div>
              <ShieldCheck />
              {te ? "స్మార్ట్ వ్యవసాయ సేవలు" : "Smart Agriculture Services"}
            </div>

            <div>
              <ShieldCheck />
              {te ? "కొనుగోలుదారులతో అనుసంధానం" : "Connect With Buyers"}
            </div>
          </div>

        </div>

        <div className="login-left-footer">
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </div>

      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">

        <div className="login-form-container">

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "20px"
          }}>
            <div className="language-switch">
              <button
                type="button"
                className={language === "en" ? "active" : ""}
                onClick={() => changeLanguage("en")}
              >
                EN
              </button>

              <button
                type="button"
                className={language === "te" ? "active" : ""}
                onClick={() => changeLanguage("te")}
              >
                తెలుగు
              </button>
            </div>
          </div>

          <div className="login-mobile-logo">
            <Sprout /> AgriConnect
          </div>

          <div className="login-heading">
            <span>
              {te ? "తిరిగి స్వాగతం" : "WELCOME BACK"}
            </span>

            <h2>
              {te ? "మీ ఖాతాలోకి లాగిన్ అవ్వండి" : "Login to Your Account"}
            </h2>

            <p>
              {te
                ? "కొనసాగించడానికి మీ వివరాలను నమోదు చేయండి."
                : "Enter your credentials to continue."}
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="login-input-group">
              <label>
                {te ? "ఈమెయిల్ చిరునామా" : "Email Address"}
              </label>

              <div className="login-input">
                <Mail />

                <input
                  type="email"
                  name="email"
                  placeholder={
                    te ? "మీ ఈమెయిల్ చిరునామా నమోదు చేయండి" : "Enter your email address"
                  }
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label>
                {te ? "పాస్‌వర్డ్" : "Password"}
              </label>

              <div className="login-input">
                <Lock />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={
                    te ? "మీ పాస్‌వర్డ్ నమోదు చేయండి" : "Enter your password"
                  }
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="login-options">

              <label className="remember-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />

                {te ? "నన్ను గుర్తుంచుకోండి" : "Remember me"}
              </label>

              <Link to="/forgot-password">
                {te ? "పాస్‌వర్డ్ మర్చిపోయారా?" : "Forgot Password?"}
              </Link>

            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button type="submit" className="login-submit">
              {te ? "ఖాతాలోకి లాగిన్ అవ్వండి" : "Login to Account"}
              <ArrowRight size={18} />
            </button>

            <p className="login-register-link">
              {te ? "మీకు ఖాతా లేదా?" : "Don't have an account?"}

              <Link to="/register">
                {te ? " ఖాతాను సృష్టించండి" : " Create Account"}
              </Link>
            </p>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Login;