import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  Sprout,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  User,
  LogOut,
  Camera,
  Save,
  Lock,
  Mail,
  Phone,
  MapPin,
  ShieldCheck
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "../styles/Profile.css";

function Profile() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const savedUser = JSON.parse(
    localStorage.getItem("agriCurrentUser") ||
    sessionStorage.getItem("agriCurrentUser") ||
    "null"
  );

  const [profile, setProfile] = useState({
    fullName: savedUser?.fullName || "",
    email: savedUser?.email || "",
    phone: savedUser?.phone || "",
    village: savedUser?.village || "",
    address: savedUser?.address || ""
  });

  const [photo, setPhoto] = useState(savedUser?.photo || "");
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];

    if (file) {
      const reader = new FileReader();

      reader.onloadend = () => {
        setPhoto(reader.result);
      };

      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();

    const updatedUser = {
      ...savedUser,
      ...profile,
      photo
    };

    const currentLocalUser = localStorage.getItem("agriCurrentUser");

    if (currentLocalUser) {
      localStorage.setItem(
        "agriCurrentUser",
        JSON.stringify(updatedUser)
      );
    } else {
      sessionStorage.setItem(
        "agriCurrentUser",
        JSON.stringify(updatedUser)
      );
    }

    const users = JSON.parse(localStorage.getItem("agriUsers") || "[]");

    const updatedUsers = users.map((user) =>
      user.email === savedUser?.email
        ? { ...user, ...profile, photo }
        : user
    );

    localStorage.setItem("agriUsers", JSON.stringify(updatedUsers));

    setMessage(
      te
        ? "ప్రొఫైల్ విజయవంతంగా అప్‌డేట్ చేయబడింది!"
        : "Profile updated successfully!"
    );
  };

  return (
    <div className="profile-layout">

      <aside className="profile-sidebar">

        <Link to="/dashboard" className="profile-brand">
          <div className="profile-brand-icon">
            <Sprout size={25} />
          </div>

          <div>
            <h2>AgriConnect</h2>
            <span>{te ? "రైతు పోర్టల్" : "Farmer Portal"}</span>
          </div>
        </Link>

        <div className="profile-menu-title">
          {te ? "ప్రధాన మెనూ" : "MAIN MENU"}
        </div>

        <nav className="profile-nav">

          <Link to="/dashboard" className="profile-nav-link">
            <LayoutDashboard size={19} />
            {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="profile-nav-link">
            <Package size={19} />
            {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders" className="profile-nav-link">
            <ShoppingCart size={19} />
            {te ? "ఆర్డర్లు" : "Orders"}
          </Link>

          <Link to="/earnings" className="profile-nav-link">
            <Wallet size={19} />
            {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/profile" className="profile-nav-link active">
            <User size={19} />
            {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>

        </nav>

        <div className="profile-sidebar-bottom">
          <Link to="/login" className="profile-logout">
            <LogOut size={19} />
            {te ? "లాగ్అవుట్" : "Logout"}
          </Link>
        </div>

      </aside>

      <main className="profile-main">

        <header className="profile-header">

          <div>
            <span className="profile-breadcrumb">
              {te ? "డ్యాష్‌బోర్డ్ / నా ప్రొఫైల్" : "Dashboard / My Profile"}
            </span>

            <h1>{te ? "నా ప్రొఫైల్" : "My Profile"}</h1>

            <p>
              {te
                ? "మీ వ్యక్తిగత సమాచారం మరియు ఖాతా సెట్టింగ్‌లను నిర్వహించండి."
                : "Manage your personal information and account settings."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
            <div className="language-switch">
              <button
                className={language === "en" ? "active" : ""}
                onClick={() => changeLanguage("en")}
              >
                EN
              </button>

              <button
                className={language === "te" ? "active" : ""}
                onClick={() => changeLanguage("te")}
              >
                తెలుగు
              </button>
            </div>

            <div className="profile-header-icon">
              <User size={24} />
            </div>
          </div>

        </header>

        <section className="profile-card">

          <div className="profile-card-heading">
            <div>
              <h2>
                {te ? "వ్యక్తిగత సమాచారం" : "Personal Information"}
              </h2>

              <p>
                {te
                  ? "మీ రైతు ప్రొఫైల్ వివరాలను అప్‌డేట్ చేయండి."
                  : "Update your farmer profile details."}
              </p>
            </div>

            <span className="profile-verified">
              <ShieldCheck size={15} />
              {te ? "రైతు ఖాతా" : "Farmer Account"}
            </span>
          </div>

          <div className="profile-photo-section">

            <div className="profile-photo">
              {photo ? (
                <img src={photo} alt="Profile" />
              ) : (
                <User size={45} />
              )}
            </div>

            <div className="profile-photo-info">
              <h3>{te ? "ప్రొఫైల్ ఫోటో" : "Profile Photo"}</h3>

              <p>
                {te
                  ? "మీ ఖాతాను వ్యక్తిగతీకరించడానికి ఫోటోను అప్‌లోడ్ చేయండి."
                  : "Upload a photo to personalize your account."}
              </p>

              <label className="profile-upload-btn">
                <Camera size={16} />
                {te ? "ఫోటో అప్‌లోడ్ చేయండి" : "Upload Photo"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoChange}
                  hidden
                />
              </label>
            </div>

          </div>

          <form onSubmit={handleSave}>

            <div className="profile-form-grid">

              <div className="profile-form-group">
                <label>{te ? "పూర్తి పేరు" : "Full Name"}</label>

                <div className="profile-input-wrapper">
                  <User size={17} />

                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    placeholder={te ? "మీ పూర్తి పేరు నమోదు చేయండి" : "Enter your full name"}
                    required
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>{te ? "ఈమెయిల్ చిరునామా" : "Email Address"}</label>

                <div className="profile-input-wrapper">
                  <Mail size={17} />

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    placeholder={te ? "మీ ఈమెయిల్ నమోదు చేయండి" : "Enter your email"}
                    required
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>{te ? "మొబైల్ నంబర్" : "Mobile Number"}</label>

                <div className="profile-input-wrapper">
                  <Phone size={17} />

                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    placeholder={te ? "మొబైల్ నంబర్ నమోదు చేయండి" : "Enter mobile number"}
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>{te ? "గ్రామం" : "Village"}</label>

                <div className="profile-input-wrapper">
                  <MapPin size={17} />

                  <input
                    type="text"
                    name="village"
                    value={profile.village}
                    onChange={handleChange}
                    placeholder={te ? "గ్రామం పేరు నమోదు చేయండి" : "Enter village name"}
                  />
                </div>
              </div>

              <div className="profile-form-group full-width">
                <label>{te ? "పూర్తి చిరునామా" : "Complete Address"}</label>

                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder={te ? "మీ పూర్తి చిరునామా నమోదు చేయండి" : "Enter your complete address"}
                  rows="4"
                />
              </div>

            </div>

            {message && (
              <div className="profile-success-message">
                {message}
              </div>
            )}

            <div className="profile-form-actions">
              <button type="submit" className="profile-save-btn">
                <Save size={17} />
                {te ? "మార్పులను సేవ్ చేయండి" : "Save Changes"}
              </button>
            </div>

          </form>

        </section>

        <section className="profile-security-card">

          <div className="profile-security-icon">
            <Lock size={22} />
          </div>

          <div className="profile-security-content">
            <h3>{te ? "ఖాతా భద్రత" : "Account Security"}</h3>

            <p>
              {te
                ? "బ్యాకెండ్ ఆథెంటికేషన్ కనెక్ట్ అయిన తర్వాత మీ ఖాతా భద్రత సెట్టింగ్‌లు అందుబాటులో ఉంటాయి."
                : "Your account security settings will be available when backend authentication is connected."}
            </p>
          </div>

          <span className="profile-coming-soon">
            {te ? "త్వరలో అందుబాటులోకి" : "Coming Soon"}
          </span>

        </section>

      </main>

    </div>
  );
}

export default Profile;