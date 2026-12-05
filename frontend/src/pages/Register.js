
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
import "../styles/Register.css";

function Register() {
  const navigate = useNavigate();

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
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    // Frontend demo registration
    const users = JSON.parse(localStorage.getItem("agriUsers") || "[]");

    const exists = users.some(
      (user) => user.email.toLowerCase() === formData.email.toLowerCase()
    );

    if (exists) {
      setError("This email is already registered.");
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

    alert("Registration successful! Please login.");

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
            <Tractor size={17} /> JOIN OUR FARMER COMMUNITY
          </span>

          <h1>
            Grow Your Future
            <br />
            With <span>AgriConnect.</span>
          </h1>

          <p>
            Connect with buyers, explore agricultural opportunities
            and grow your farming business with technology.
          </p>

          <div className="register-benefits">
            <div>✓ Connect directly with buyers</div>
            <div>✓ Explore agricultural products</div>
            <div>✓ Access farming information</div>
          </div>
        </div>

        <div className="register-left-footer">
          Empowering Farmers. Growing Together.
        </div>
      </div>

      <div className="register-right">
        <div className="register-form-container">

          <div className="register-heading">
            <div className="register-mobile-logo">
              <Sprout /> AgriConnect
            </div>

            <span>CREATE YOUR ACCOUNT</span>
            <h2>Join AgriConnect</h2>
            <p>Create your farmer account to get started.</p>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="register-input-group">
              <label>Full Name</label>
              <div className="register-input">
                <User />
                <input
                  type="text"
                  name="fullName"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Email Address</label>
              <div className="register-input">
                <Mail />
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Mobile Number</label>
              <div className="register-input">
                <Phone />
                <input
                  type="tel"
                  name="phone"
                  placeholder="Enter mobile number"
                  pattern="[0-9]{10}"
                  maxLength="10"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Village / Location</label>
              <div className="register-input">
                <MapPin />
                <input
                  type="text"
                  name="village"
                  placeholder="Enter your village"
                  value={formData.village}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-input-group">
              <label>Password</label>
              <div className="register-input">
                <Lock />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff /> : <Eye />}
                </button>
              </div>
            </div>

            <div className="register-input-group">
              <label>Confirm Password</label>
              <div className="register-input">
                <Lock />
                <input
                  type="password"
                  name="confirmPassword"
                  placeholder="Confirm your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            {error && <div className="register-error">{error}</div>}

            <button type="submit" className="register-submit">
              Create Account <ArrowRight size={18} />
            </button>

            <p className="register-login-link">
              Already have an account? <Link to="/login">Login</Link>
            </p>

          </form>
        </div>
      </div>

    </div>
  );
}

export default Register;
