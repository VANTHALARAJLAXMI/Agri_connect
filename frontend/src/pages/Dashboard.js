
import React, { useEffect, useState } from "react";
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
  Clock,
  Store,
  Landmark,
  ClipboardList,
  BookOpen,
  CloudSun,
  MessageCircle
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import { getJson, logoutSession } from "../services/api";
import AgriChatbot from "../components/AgriChatbot";
import FarmerWeatherWidget from "../components/FarmerWeatherWidget";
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
  const [businessSummary, setBusinessSummary] = useState({
    products: 0,
    orders: 0,
    earnings: 0
  });
  const [logoutError, setLogoutError] = useState("");

  useEffect(() => {
    Promise.all([
      getJson("/api/products/mine"),
      getJson("/api/orders"),
      getJson("/api/orders/earnings")
    ]).then(([productData, orderData, earningsData]) => {
      setBusinessSummary({
        products: productData.products.length,
        orders: orderData.orders.filter((order) =>
          ["confirmed", "processing"].includes(order.orderStatus)
        ).length,
        earnings: earningsData.totalEarnings
      });
    }).catch((error) => {
      console.error("Could not load farmer dashboard summary:", error.message);
    });
  }, []);

  const handleLogout = async () => {
    setLogoutError("");
    try {
      await logoutSession();
      navigate("/login");
    } catch (logoutRequestError) {
      setLogoutError(logoutRequestError.message);
    }
  };

  const stats = [
    {
      title: te ? "మొత్తం ఉత్పత్తులు" : "Total Products",
      value: String(businessSummary.products),
      change: te ? "మీ ఉత్పత్తుల జాబితా" : "Your listed products",
      icon: <Package />,
      color: "green"
    },
    {
      title: te ? "యాక్టివ్ ఆర్డర్లు" : "Active Orders",
      value: String(businessSummary.orders),
      change: te ? "కొనుగోలుదారుల ఆర్డర్లు" : "Buyer orders to fulfill",
      icon: <ShoppingCart />,
      color: "orange"
    },
    {
      title: te ? "మొత్తం ఆదాయం" : "Total Earnings",
      value: `₹${businessSummary.earnings.toLocaleString("en-IN")}`,
      change: te ? "డెమో ఆదాయం" : "Demo earnings",
      icon: <Wallet />,
      color: "blue"
    },
    {
      title: te ? "వృద్ధి రేటు" : "Growth Rate",
      value: "—",
      change: te
        ? "వ్యాపార కార్యకలాపాల కోసం వేచి ఉంది"
        : "Waiting for business activity",
      icon: <ArrowUpRight />,
      color: "purple"
    }
  ];

  return (
    <div className="dashboard-page">

      {/* SIDEBAR */}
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
            <LayoutDashboard />
            {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="dashboard-nav-link">
            <Package />
            {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders" className="dashboard-nav-link">
            <ShoppingCart />
            {te ? "నా ఆర్డర్లు" : "My Orders"}
          </Link>

          <Link to="/earnings" className="dashboard-nav-link">
            <Wallet />
            {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/weather" className="dashboard-nav-link">
            <CloudSun />
            {te ? "వాతావరణ సమాచారం" : "Weather Updates"}
          </Link>

          <Link to="/crop-recommendation" className="dashboard-nav-link">
            <Sprout />
            {te ? "పంటల సిఫార్సులు" : "Crop Recommendations"}
          </Link>

          <Link to="/disease-detection" className="dashboard-nav-link">
            <ClipboardList />
            {te ? "పంట వ్యాధుల గుర్తింపు" : "Disease Detection"}
          </Link>

          <Link to="/ai-assistant" className="dashboard-nav-link">
            <MessageCircle />
            {te ? "AI వ్యవసాయ సహాయకుడు" : "AI Farming Assistant"}
          </Link>

          {/* NEW: CROP MARKET */}
          <Link to="/market" className="dashboard-nav-link">
            <Store />
            {te ? "పంట మార్కెట్ ధరలు" : "Crop Market Prices"}
          </Link>

          {/* NEW: GOVERNMENT SCHEMES */}
          <Link to="/schemes" className="dashboard-nav-link">
            <Landmark />
            {te ? "ప్రభుత్వ పథకాలు" : "Government Schemes"}
          </Link>

          <Link to="/advisories" className="dashboard-nav-link">
            <BookOpen />
            {te ? "వ్యవసాయ సూచనలు" : "Agricultural Advisories"}
          </Link>

          <Link to="/crop-reports" className="dashboard-nav-link">
            <ClipboardList />
            {te ? "పంట సమస్య నివేదిక" : "Report Crop Issue"}
          </Link>

          <Link to="/profile" className="dashboard-nav-link">
            <User />
            {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>

          <Link to="/notifications" className="dashboard-nav-link">
            <Bell />
            {te ? "నోటిఫికేషన్లు" : "Notifications"}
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
            <LogOut />
            {te ? "లాగ్అవుట్" : "Logout"}
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboard-main">
        {logoutError && <p role="alert">{logoutError}</p>}

        {/* TOPBAR */}
        <header className="dashboard-topbar">

          <div>
            <div className="dashboard-breadcrumb">
              <span>{te ? "పేజీలు" : "Pages"}</span> /{" "}
              {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
            </div>

            <h2>
              {te ? "రైతు డ్యాష్‌బోర్డ్" : "Farmer Dashboard"}
            </h2>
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

        {/* WELCOME SECTION */}
        <section className="dashboard-welcome">

          <div className="welcome-content">

            <span className="welcome-label">
              <Sprout size={16} />
              {te ? "రైతు నియంత్రణ కేంద్రం" : "FARMER CONTROL CENTER"}
            </span>

            <h1>
              {te
                ? `తిరిగి స్వాగతం, ${firstName}!`
                : `Welcome back, ${firstName}!`}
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

        {/* STATISTICS */}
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

        <FarmerWeatherWidget />

        {/* ACTIVITIES AND QUICK ACTIONS */}
        <section className="dashboard-content-grid">

          <div className="dashboard-panel activities-panel">

            <div className="panel-heading">
              <div>
                <h3>
                  {te ? "ఇటీవలి కార్యకలాపాలు" : "Recent Activities"}
                </h3>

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
                  {te
                    ? "ఇటీవలి కార్యకలాపాలు లేవు"
                    : "No recent activities"}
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
                  {te
                    ? "మీ వ్యాపారాన్ని సులభంగా నిర్వహించండి"
                    : "Manage your business easily"}
                </p>
              </div>
            </div>

            <Link to="/products" className="quick-action">

              <div className="quick-action-icon green">
                <PlusCircle />
              </div>

              <div>
                <h4>
                  {te ? "కొత్త ఉత్పత్తిని జోడించండి" : "Add New Product"}
                </h4>

                <p>
                  {te
                    ? "మీ వ్యవసాయ ఉత్పత్తులను నమోదు చేయండి"
                    : "List your agricultural products"}
                </p>
              </div>

              <ArrowUpRight />
            </Link>

            <Link to="/orders" className="quick-action">

              <div className="quick-action-icon orange">
                <ShoppingCart />
              </div>

              <div>
                <h4>
                  {te ? "ఆర్డర్లను నిర్వహించండి" : "Manage Orders"}
                </h4>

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
                <h4>
                  {te ? "ప్రొఫైల్‌ను అప్‌డేట్ చేయండి" : "Update Profile"}
                </h4>

                <p>
                  {te ? "మీ రైతు వివరాలను నిర్వహించండి" : "Manage your farmer details"}
                </p>
              </div>

              <ArrowUpRight />
            </Link>

            {/* NEW: MARKET QUICK ACTION */}
            <Link to="/market" className="quick-action">

              <div className="quick-action-icon green">
                <Store />
              </div>

              <div>
                <h4>
                  {te ? "పంట మార్కెట్ ధరలు" : "Crop Market Prices"}
                </h4>

                <p>
                  {te
                    ? "వివిధ పంటల ధరలను చూడండి"
                    : "Check prices of different crops"}
                </p>
              </div>

              <ArrowUpRight />
            </Link>

            {/* NEW: SCHEMES QUICK ACTION */}
            <Link to="/schemes" className="quick-action">

              <div className="quick-action-icon blue">
                <Landmark />
              </div>

              <div>
                <h4>
                  {te ? "ప్రభుత్వ పథకాలు" : "Government Schemes"}
                </h4>

                <p>
                  {te
                    ? "రైతుల కోసం అందుబాటులో ఉన్న పథకాలను చూడండి"
                    : "Explore available farmer government schemes"}
                </p>
              </div>

              <ArrowUpRight />
            </Link>

          </div>
        </section>

        {/* FARMER LOCATION */}
        <section className="dashboard-location">

          <div className="location-icon">
            <MapPin />
          </div>

          <div>
            <h4>
              {te
                ? "మీ వ్యవసాయ ప్రయాణం ఇక్కడ ప్రారంభం"
                : "Your Farming Journey Starts Here"}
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

        {/* FOOTER */}
        <footer className="dashboard-footer">
          © 2026 AgriConnect.{" "}
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </footer>

      </main>
      <AgriChatbot mode="floating" language={language} />
    </div>
  );
}

export default Dashboard;
