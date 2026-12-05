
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
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();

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
      setError("Invalid email or password. Please try again.");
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
            YOUR FARMING JOURNEY STARTS HERE
          </span>

          <h1>
            Welcome Back,
            <br />
            <span>Farmer!</span>
          </h1>

          <p>
            Login to your AgriConnect account and explore
            smarter agricultural opportunities.
          </p>

          <div className="login-benefits">
            <div><ShieldCheck /> Secure Farmer Access</div>
            <div><ShieldCheck /> Smart Agriculture Services</div>
            <div><ShieldCheck /> Connect With Buyers</div>
          </div>

        </div>

        <div className="login-left-footer">
          Empowering Farmers. Growing Together.
        </div>

      </div>

      {/* RIGHT PANEL */}
      <div className="login-right">

        <div className="login-form-container">

          <div className="login-mobile-logo">
            <Sprout /> AgriConnect
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Login to Your Account</h2>
            <p>Enter your credentials to continue.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="login-input-group">
              <label>Email Address</label>

              <div className="login-input">
                <Mail />

                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email address"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="login-input-group">
              <label>Password</label>

              <div className="login-input">
                <Lock />

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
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
                Remember me
              </label>

              <Link to="/forgot-password">
                Forgot Password?
              </Link>

            </div>

            {error && (
              <div className="login-error">
                {error}
              </div>
            )}

            <button type="submit" className="login-submit">
              Login to Account <ArrowRight size={18} />
            </button>

            <p className="login-register-link">
              Don't have an account?
              <Link to="/register"> Create Account</Link>
            </p>

          </form>

        </div>

      </div>

    </div>
  );
}

export default Login;
