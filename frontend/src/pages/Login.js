import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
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
import { requestJson, saveSession } from "../services/api";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";
  const isAdminLogin = location.pathname === "/admin/login";
  const isOfficerLogin = location.pathname === "/officer/login";
  const isProvisionedLogin = isAdminLogin || isOfficerLogin;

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { user } = await requestJson(
        isAdminLogin
          ? "/api/auth/admin/login"
          : isOfficerLogin
            ? "/api/auth/officer/login"
            : "/api/auth/login",
        { method: "POST", body: { ...formData, rememberMe } }
      );
      saveSession(user, rememberMe);
      navigate(user.role === "admin"
        ? "/admin"
        : user.role === "officer"
          ? "/officer"
          : user.role === "buyer"
            ? "/buyer"
            : "/dashboard");
    } catch (loginError) {
      setError(loginError.message);
    }
  };

  return (
    <div className={`login-page${isAdminLogin ? " login-page--admin" : isOfficerLogin ? " login-page--officer" : ""}`}>

      {/* LEFT PANEL */}
      <div className="login-left">

        <div className="login-brand">
          <Sprout size={32} />
          <span>AgriConnect</span>
        </div>

        <div className="login-welcome">

          <span className="login-tag">
            <Tractor size={17} />
            {isAdminLogin
              ? (te ? "నిర్వాహక ప్రవేశం" : "ADMINISTRATOR ACCESS")
              : isOfficerLogin
                ? (te ? "వ్యవసాయ అధికారి ప్రవేశం" : "AGRICULTURE OFFICER ACCESS")
              : te
                ? "మీ వ్యవసాయ ప్రయాణం ఇక్కడ ప్రారంభమవుతుంది"
                : "YOUR FARMING JOURNEY STARTS HERE"}
          </span>

          <h1>
            {isAdminLogin
              ? (te ? "నిర్వాహక స్వాగతం," : "Administrator Sign In,")
              : isOfficerLogin
                ? (te ? "అధికారి స్వాగతం," : "Officer Sign In,")
              : te ? "తిరిగి స్వాగతం," : "Welcome Back,"}
            <br />
            <span>{isProvisionedLogin ? "AgriConnect" : te ? "రైతు!" : "Farmer!"}</span>
          </h1>

          <p>
            {isAdminLogin
              ? (te ? "నిర్వాహక ఖాతాతో కొనసాగించండి." : "Sign in with your provisioned administrator account.")
              : isOfficerLogin
                ? (te ? "నిర్వాహకుడు సృష్టించిన వ్యవసాయ అధికారి ఖాతాతో ప్రవేశించండి." : "Sign in with the agriculture officer account created by an administrator.")
              : te
                ? "మీ AgriConnect ఖాతాలోకి లాగిన్ అయి మెరుగైన వ్యవసాయ అవకాశాలను అన్వేషించండి."
                : "Login to your AgriConnect account and explore smarter agricultural opportunities."}
          </p>

          {!isProvisionedLogin && (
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
          )}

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
              {isAdminLogin
                ? (te ? "నిర్వాహక లాగిన్" : "ADMIN LOGIN")
                : isOfficerLogin
                  ? (te ? "వ్యవసాయ అధికారి లాగిన్" : "AGRICULTURE OFFICER LOGIN")
                : te ? "తిరిగి స్వాగతం" : "WELCOME BACK"}
            </span>

            <h2>
              {isAdminLogin
                ? (te ? "నిర్వాహక ఖాతాలోకి లాగిన్ అవ్వండి" : "Admin Sign In")
                : isOfficerLogin
                  ? (te ? "వ్యవసాయ అధికారి ఖాతాలోకి లాగిన్ అవ్వండి" : "Agriculture Officer Sign In")
                : te ? "మీ ఖాతాలోకి లాగిన్ అవ్వండి" : "Login to Your Account"}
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

            {!isProvisionedLogin && <div className="login-options">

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

            </div>}

            {error && (
              <div className="login-error" role="alert">
                {error}
              </div>
            )}

            <button type="submit" className="login-submit">
              {te ? "ఖాతాలోకి లాగిన్ అవ్వండి" : "Login to Account"}
              <ArrowRight size={18} />
            </button>

            {isProvisionedLogin ? (
              <p className="login-register-link">
                <Link to="/login">{te ? "సాధారణ లాగిన్" : "Farmer / Buyer Login"}</Link>
              </p>
            ) : (
              <>
                <p className="login-register-link">
                  {te ? "మీకు ఖాతా లేదా?" : "Don't have an account?"}
                  <Link to="/register">
                    {te ? " ఖాతాను సృష్టించండి" : " Create Account"}
                  </Link>
                </p>
                <p className="login-register-link">
                  <Link to="/admin/login">{te ? "నిర్వాహక లాగిన్" : "Admin Login"}</Link>
                </p>
                <p className="login-register-link">
                  <Link to="/officer/login">{te ? "వ్యవసాయ అధికారి లాగిన్" : "Agriculture Officer Login"}</Link>
                </p>
              </>
            )}

          </form>

        </div>

      </div>

    </div>
  );
}

export default Login;