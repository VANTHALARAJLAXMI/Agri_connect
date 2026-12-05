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

import "../styles/Profile.css";

function Profile() {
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

    setMessage("Profile updated successfully!");

  };

  return (
    <div className="profile-layout">

      {/* SIDEBAR */}

      <aside className="profile-sidebar">

        <Link to="/dashboard" className="profile-brand">
          <div className="profile-brand-icon">
            <Sprout size={25} />
          </div>

          <div>
            <h2>AgriConnect</h2>
            <span>Farmer Portal</span>
          </div>
        </Link>

        <div className="profile-menu-title">MAIN MENU</div>

        <nav className="profile-nav">

          <Link to="/dashboard" className="profile-nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/products" className="profile-nav-link">
            <Package size={19} />
            My Products
          </Link>

          <Link to="/orders" className="profile-nav-link">
            <ShoppingCart size={19} />
            Orders
          </Link>

          <Link to="/earnings" className="profile-nav-link">
            <Wallet size={19} />
            Earnings
          </Link>

          <Link to="/profile" className="profile-nav-link active">
            <User size={19} />
            My Profile
          </Link>

        </nav>

        <div className="profile-sidebar-bottom">
          <Link to="/login" className="profile-logout">
            <LogOut size={19} />
            Logout
          </Link>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="profile-main">

        <header className="profile-header">

          <div>
            <span className="profile-breadcrumb">
              Dashboard / My Profile
            </span>

            <h1>My Profile</h1>

            <p>Manage your personal information and account settings.</p>
          </div>

          <div className="profile-header-icon">
            <User size={24} />
          </div>

        </header>

        {/* PROFILE CARD */}

        <section className="profile-card">

          <div className="profile-card-heading">
            <div>
              <h2>Personal Information</h2>
              <p>Update your farmer profile details.</p>
            </div>

            <span className="profile-verified">
              <ShieldCheck size={15} />
              Farmer Account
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
              <h3>Profile Photo</h3>
              <p>Upload a photo to personalize your account.</p>

              <label className="profile-upload-btn">
                <Camera size={16} />
                Upload Photo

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
                <label>Full Name</label>

                <div className="profile-input-wrapper">
                  <User size={17} />

                  <input
                    type="text"
                    name="fullName"
                    value={profile.fullName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>Email Address</label>

                <div className="profile-input-wrapper">
                  <Mail size={17} />

                  <input
                    type="email"
                    name="email"
                    value={profile.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>Mobile Number</label>

                <div className="profile-input-wrapper">
                  <Phone size={17} />

                  <input
                    type="tel"
                    name="phone"
                    value={profile.phone}
                    onChange={handleChange}
                    placeholder="Enter mobile number"
                  />
                </div>
              </div>

              <div className="profile-form-group">
                <label>Village</label>

                <div className="profile-input-wrapper">
                  <MapPin size={17} />

                  <input
                    type="text"
                    name="village"
                    value={profile.village}
                    onChange={handleChange}
                    placeholder="Enter village name"
                  />
                </div>
              </div>

              <div className="profile-form-group full-width">
                <label>Complete Address</label>

                <textarea
                  name="address"
                  value={profile.address}
                  onChange={handleChange}
                  placeholder="Enter your complete address"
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
                Save Changes
              </button>

            </div>

          </form>

        </section>

        {/* SECURITY CARD */}

        <section className="profile-security-card">

          <div className="profile-security-icon">
            <Lock size={22} />
          </div>

          <div className="profile-security-content">
            <h3>Account Security</h3>
            <p>
              Your account security settings will be available
              when backend authentication is connected.
            </p>
          </div>

          <span className="profile-coming-soon">
            Coming Soon
          </span>

        </section>

      </main>

    </div>
  );
}

export default Profile;