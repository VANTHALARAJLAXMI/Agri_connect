import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sprout,
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  Tractor
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "../styles/Register.css";

function Register() {
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    village: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (formData.password.length < 6) {
      setError(
        te
          ? "పాస్‌వర్డ్‌లో కనీసం 6 అక్షరాలు ఉండాలి."
          : "Password must contain at least 6 characters."
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError(
        te
          ? "పాస్‌వర్డ్‌లు సరిపోలడం లేదు."
          : "Passwords do not match."
      );
      return;
    }

    const users = JSON.parse(localStorage.getItem("agriUsers") || "[]");

    const exists = users.some(
      (user) => user.email.toLowerCase() === formData.email.toLowerCase()
    );

    if (exists) {
      setError(
        te
          ? "ఈ ఈమెయిల్ ఇప్పటికే రిజిస్టర్ చేయబడింది."
          : "This email is already registered."
      );
      return;
    }

    users.push({
      fullName: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      village: formData.village,
      password: formData.password
    });

    localStorage.setItem("agriUsers", JSON.stringify(users));

    alert(
      te
        ? "రిజిస్ట్రేషన్ విజయవంతమైంది! దయచేసి లాగిన్ అవ్వండి."
        : "Registration successful! Please login."
    );

    navigate("/login");
  };

  return (
    <div className="register-page">

      <div className="register-left">

        <div className="register-brand">
          <Sprout size={32} />
          <span>AgriConnect</span>
        </div>

        <div className="register-welcome">

          <span className="register-tag">
            <Tractor size={17} />
            {te ? "రైతుల సమాజంలో చేరండి" : "JOIN OUR FARMER COMMUNITY"}
          </span>

          <h1>
            {te ? "మీ భవిష్యత్తును" : "Grow Your Future"}
            <br />
            {te ? "అభివృద్ధి చేయండి" : "With"}{" "}
            <span>AgriConnect.</span>
          </h1>

          <p>
            {te
              ? "కొనుగోలుదారులతో అనుసంధానం అవ్వండి, వ్యవసాయ అవకాశాలను అన్వేషించండి మరియు సాంకేతికతతో మీ వ్యవసాయ వ్యాపారాన్ని అభివృద్ధి చేసుకోండి."
              : "Connect with buyers, explore agricultural opportunities and grow your farming business with technology."}
          </p>

          <div className="register-benefits">
            <div>
              ✓ {te ? "కొనుగోలుదారులతో నేరుగా అనుసంధానం" : "Connect directly with buyers"}
            </div>

            <div>
              ✓ {te ? "వ్యవసాయ ఉత్పత్తులను అన్వేషించండి" : "Explore agricultural products"}
            </div>

            <div>
              ✓ {te ? "వ్యవసాయ సమాచారాన్ని పొందండి" : "Access farming information"}
            </div>
          </div>

        </div>

        <div className="register-left-footer">
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </div>

      </div>

      <div className="register-right">

        <div className="register-form-container">

          <div style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "18px"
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

          <div className="register-heading">

            <div className="register-mobile-logo">
              <Sprout /> AgriConnect
            </div>

            <span>
              {te ? "మీ ఖాతాను సృష్టించండి" : "CREATE YOUR ACCOUNT"}
            </span>

            <h2>
              {te ? "AgriConnect లో చేరండి" : "Join AgriConnect"}
            </h2>

            <p>
              {te
                ? "ప్రారంభించడానికి మీ రైతు ఖాతాను సృష్టించండి."
                : "Create your farmer account to get started."}
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-input-group">
              <label>{te ? "పూర్తి పేరు" : "Full Name"}</label>

              <div className="register-input">
                <User />

                <input
                  type="text"
                  name="fullName"
                  placeholder={te ? "మీ పూర్తి పేరు నమోదు చేయండి" : "Enter your full name"}
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "ఈమెయిల్ చిరునామా" : "Email Address"}</label>

              <div className="register-input">
                <Mail />

                <input
                  type="email"
                  name="email"
                  placeholder={te ? "మీ ఈమెయిల్ నమోదు చేయండి" : "Enter your email"}
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "మొబైల్ నంబర్" : "Mobile Number"}</label>

              <div className="register-input">
                <Phone />

                <input
                  type="tel"
                  name="phone"
                  placeholder={te ? "10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి" : "Enter mobile number"}
                  pattern="[0-9]{10}"
                  maxLength="10"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "గ్రామం / ప్రాంతం" : "Village / Location"}</label>

              <div className="register-input">
                <MapPin />

                <input
                  type="text"
                  name="village"
                  placeholder={te ? "మీ గ్రామం పేరు నమోదు చేయండి" : "Enter your village"}
                  value={formData.village}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "పాస్‌వర్డ్" : "Password"}</label>

              <div className="register-input">
                <Lock />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder={te ? "పాస్‌వర్డ్ సృష్టించండి" : "Create password"}
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="register-input-group">
              <label>{te ? "పాస్‌వర్డ్‌ను నిర్ధారించండి" : "Confirm Password"}</label>

              <div className="register-input">
                <Lock />

                <input
                  type="password"
                  name="confirmPassword"
                  placeholder={te ? "మీ పాస్‌వర్డ్‌ను మళ్లీ నమోదు చేయండి" : "Confirm your password"}
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}

            <button type="submit" className="register-submit">
              {te ? "ఖాతాను సృష్టించండి" : "Create Account"}
              <ArrowRight size={18} />
            </button>

            <p className="register-login-link">
              {te ? "ఇప్పటికే ఖాతా ఉందా?" : "Already have an account?"}{" "}
              <Link to="/login">
                {te ? "లాగిన్" : "Login"}
              </Link>
            </p>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Register;