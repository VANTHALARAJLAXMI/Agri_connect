
import React from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Sprout,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  PlusCircle,
  ArrowUpRight,
  Bell,
  User,
  LogOut,
  Tractor,
  Leaf,
  MapPin,
  Clock
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const user =
    JSON.parse(localStorage.getItem("agriCurrentUser") || "null") ||
    JSON.parse(sessionStorage.getItem("agriCurrentUser") || "null");

  const farmerName = user?.name || user?.fullName || "Farmer";
  const firstName = farmerName.split(" ")[0];
  const location = user?.location || user?.village;

  const handleLogout = () => {
    localStorage.removeItem("agriCurrentUser");
    sessionStorage.removeItem("agriCurrentUser");
    navigate("/login");
  };

  const stats = [
    {
      title: te ? "మొత్తం ఉత్పత్తులు" : "Total Products",
      value: "0",
      change: te ? "ఇంకా ఉత్పత్తులు జోడించలేదు" : "No products added yet",
      icon: <Package />,
      color: "green"
    },
    {
      title: te ? "యాక్టివ్ ఆర్డర్లు" : "Active Orders",
      value: "0",
      change: te ? "యాక్టివ్ ఆర్డర్లు లేవు" : "No active orders",
      icon: <ShoppingCart />,
      color: "orange"
    },
    {
      title: te ? "మొత్తం ఆదాయం" : "Total Earnings",
      value: "₹0",
      change: te ? "ఇంకా ఆదాయం లేదు" : "No earnings yet",
      icon: <Wallet />,
      color: "blue"
    },
    {
      title: te ? "వృద్ధి రేటు" : "Growth Rate",
      value: "0%",
      change: te ? "వ్యాపార కార్యకలాపాల కోసం వేచి ఉంది" : "Waiting for business activity",
      icon: <ArrowUpRight />,
      color: "purple"
    }
  ];

  return (
    <div className="dashboard-page">
      <aside className="dashboard-sidebar">
        <Link to="/" className="dashboard-logo">
          <div className="dashboard-logo-icon">
            <Sprout />
          </div>
          <span>AgriConnect</span>
        </Link>

        <div className="sidebar-section-title">
          {te ? "ప్రధాన మెనూ" : "MAIN MENU"}
        </div>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">
            <LayoutDashboard /> {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="dashboard-nav-link">
            <Package /> {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders" className="dashboard-nav-link">
            <ShoppingCart /> {te ? "నా ఆర్డర్లు" : "My Orders"}
          </Link>

          <Link to="/earnings" className="dashboard-nav-link">
            <Wallet /> {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/profile" className="dashboard-nav-link">
            <User /> {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>

          <Link to="/notifications" className="dashboard-nav-link">
            <Bell /> {te ? "నోటిఫికేషన్లు" : "Notifications"}
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <Leaf />
            <h4>{te ? "కలిసి ఎదుగుదాం!" : "Grow Together!"}</h4>
            <p>
              {te
                ? "కొనుగోలుదారులతో కనెక్ట్ అయి మీ వ్యవసాయ వ్యాపారాన్ని అభివృద్ధి చేసుకోండి."
                : "Connect with buyers and grow your farming business."}
            </p>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut /> {te ? "లాగ్అవుట్" : "Logout"}
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <div className="dashboard-breadcrumb">
              <span>{te ? "పేజీలు" : "Pages"}</span> /{" "}
              {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
            </div>
            <h2>{te ? "రైతు డ్యాష్‌బోర్డ్" : "Farmer Dashboard"}</h2>
          </div>

          <div className="dashboard-top-actions">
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

            <Link to="/notifications" className="dashboard-icon-button">
              <Bell />
            </Link>

            <div className="dashboard-user">
              <div className="dashboard-avatar">
                {farmerName.charAt(0).toUpperCase()}
              </div>
              <div>
                <strong>{farmerName}</strong>
                <small>{te ? "రైతు ఖాతా" : "Farmer Account"}</small>
              </div>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-label">
              <Sprout size={16} />
              {te ? "రైతు నియంత్రణ కేంద్రం" : "FARMER CONTROL CENTER"}
            </span>

            <h1>
              {te ? `తిరిగి స్వాగతం, ${firstName}!` : `Welcome back, ${firstName}!`}
            </h1>

            <p>
              {te
                ? "మీ వ్యవసాయ వ్యాపారాన్ని నిర్వహించండి, ఆర్డర్లను ట్రాక్ చేయండి మరియు కొనుగోలుదారులతో కనెక్ట్ అవ్వండి."
                : "Manage your agricultural business, track your orders and connect with buyers in one place."}
            </p>

            <Link to="/products" className="welcome-button">
              {te ? "ఉత్పత్తులను చూడండి" : "Explore Products"}
              <ArrowUpRight size={18} />
            </Link>
          </div>

          <div className="welcome-illustration">
            <Tractor size={125} strokeWidth={1.1} />
          </div>
        </section>

        <section className="dashboard-stats">
          {stats.map((stat, index) => (
            <div className="dashboard-stat-card" key={index}>
              <div className={`stat-icon ${stat.color}`}>
                {stat.icon}
              </div>

              <div className="stat-info">
                <p>{stat.title}</p>
                <h2>{stat.value}</h2>
                <small>{stat.change}</small>
              </div>
            </div>
          ))}
        </section>

        <section className="dashboard-content-grid">
          <div className="dashboard-panel activities-panel">
            <div className="panel-heading">
              <div>
                <h3>{te ? "ఇటీవలి కార్యకలాపాలు" : "Recent Activities"}</h3>
                <p>
                  {te
                    ? "మీ వ్యవసాయ వ్యాపారానికి సంబంధించిన తాజా అప్‌డేట్స్"
                    : "Your latest farming business updates"}
                </p>
              </div>
            </div>

            <div className="activity-list">
              <div className="notification-empty">
                <Clock size={35} />
                <h3>
                  {te ? "ఇటీవలి కార్యకలాపాలు లేవు" : "No recent activities"}
                </h3>
                <p>
                  {te
                    ? "మీ వ్యాపార కార్యకలాపాలు ఇక్కడ కనిపిస్తాయి."
                    : "Your actual business activities will appear here."}
                </p>
              </div>
            </div>
          </div>

          <div className="dashboard-panel quick-panel">
            <div className="panel-heading">
              <div>
                <h3>{te ? "త్వరిత చర్యలు" : "Quick Actions"}</h3>
                <p>
                  {te ? "మీ వ్యాపారాన్ని సులభంగా నిర్వహించండి" : "Manage your business easily"}
                </p>
              </div>
            </div>

            <Link to="/products" className="quick-action">
              <div className="quick-action-icon green">
                <PlusCircle />
              </div>
              <div>
                <h4>{te ? "కొత్త ఉత్పత్తిని జోడించండి" : "Add New Product"}</h4>
                <p>
                  {te ? "మీ వ్యవసాయ ఉత్పత్తులను నమోదు చేయండి" : "List your agricultural products"}
                </p>
              </div>
              <ArrowUpRight />
            </Link>

            <Link to="/orders" className="quick-action">
              <div className="quick-action-icon orange">
                <ShoppingCart />
              </div>
              <div>
                <h4>{te ? "ఆర్డర్లను నిర్వహించండి" : "Manage Orders"}</h4>
                <p>
                  {te ? "మీ కస్టమర్ ఆర్డర్లను చూడండి" : "Check your customer orders"}
                </p>
              </div>
              <ArrowUpRight />
            </Link>

            <Link to="/profile" className="quick-action">
              <div className="quick-action-icon blue">
                <User />
              </div>
              <div>
                <h4>{te ? "ప్రొఫైల్‌ను అప్‌డేట్ చేయండి" : "Update Profile"}</h4>
                <p>
                  {te ? "మీ రైతు వివరాలను నిర్వహించండి" : "Manage your farmer details"}
                </p>
              </div>
              <ArrowUpRight />
            </Link>
          </div>
        </section>

        <section className="dashboard-location">
          <div className="location-icon">
            <MapPin />
          </div>
          <div>
            <h4>
              {te ? "మీ వ్యవసాయ ప్రయాణం ఇక్కడ ప్రారంభం" : "Your Farming Journey Starts Here"}
            </h4>
            <p>
              {location
                ? `${te ? "నమోదు చేసిన ప్రాంతం" : "Registered location"}: ${location}`
                : te
                  ? "మీరు నమోదు చేసిన ప్రాంతం ఇక్కడ కనిపిస్తుంది."
                  : "Your registered location will appear here."}
            </p>
          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 AgriConnect.{" "}
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
