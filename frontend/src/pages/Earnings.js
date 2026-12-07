import React from "react";
import { Link } from "react-router-dom";
import {
  Sprout,
  LayoutDashboard,
  Package,
  ShoppingCart,
  Wallet,
  User,
  LogOut,
  TrendingUp,
  IndianRupee,
  Clock,
  CheckCircle,
  ArrowUpRight,
  CalendarDays
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "../styles/Earnings.css";

function Earnings() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const monthlyEarnings = [
    { month: te ? "జూలై" : "July", amount: 0 },
    { month: te ? "ఆగస్టు" : "August", amount: 0 },
    { month: te ? "సెప్టెంబర్" : "September", amount: 0 },
    { month: te ? "అక్టోబర్" : "October", amount: 0 },
    { month: te ? "నవంబర్" : "November", amount: 0 },
    { month: te ? "డిసెంబర్" : "December", amount: 0 }
  ];

  const payments = [];

  const totalReceived = payments
    .filter(payment => payment.status === "Received")
    .reduce((total, payment) => total + payment.amount, 0);

  const totalPending = payments
    .filter(payment => payment.status === "Pending")
    .reduce((total, payment) => total + payment.amount, 0);

  const totalEarnings = totalReceived + totalPending;

  return (
    <div className="earnings-layout">

      <aside className="earnings-sidebar">
        <Link to="/dashboard" className="earnings-brand">
          <div className="earnings-brand-icon">
            <Sprout size={25} />
          </div>

          <div>
            <h2>AgriConnect</h2>
            <span>{te ? "రైతు పోర్టల్" : "Farmer Portal"}</span>
          </div>
        </Link>

        <div className="earnings-menu-title">
          {te ? "ప్రధాన మెనూ" : "MAIN MENU"}
        </div>

        <nav className="earnings-nav">
          <Link to="/dashboard" className="earnings-nav-link">
            <LayoutDashboard size={19} />
            {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="earnings-nav-link">
            <Package size={19} />
            {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders" className="earnings-nav-link">
            <ShoppingCart size={19} />
            {te ? "ఆర్డర్లు" : "Orders"}
          </Link>

          <Link to="/earnings" className="earnings-nav-link active">
            <Wallet size={19} />
            {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/profile" className="earnings-nav-link">
            <User size={19} />
            {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>
        </nav>

        <div className="earnings-sidebar-bottom">
          <Link to="/login" className="earnings-logout">
            <LogOut size={19} />
            {te ? "లాగ్అవుట్" : "Logout"}
          </Link>
        </div>
      </aside>

      <main className="earnings-main">

        <header className="earnings-header">
          <div>
            <span className="earnings-breadcrumb">
              {te ? "డ్యాష్‌బోర్డ్ / ఆదాయం" : "Dashboard / Earnings"}
            </span>

            <h1>{te ? "నా ఆదాయం" : "My Earnings"}</h1>

            <p>
              {te
                ? "మీ వ్యవసాయ వ్యాపార ఆదాయం మరియు చెల్లింపులను పర్యవేక్షించండి."
                : "Track your agricultural business income and payments."}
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

            <div className="earnings-header-icon">
              <Wallet size={24} />
            </div>
          </div>
        </header>

        <section className="earnings-stats">

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>{te ? "మొత్తం ఆదాయం" : "Total Earnings"}</span>
              <IndianRupee size={21} />
            </div>

            <h2>₹{totalEarnings.toLocaleString("en-IN")}</h2>

            <p>
              <TrendingUp size={15} />
              {te ? "మొత్తం ఆదాయం" : "Total earnings"}
            </p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>{te ? "అందిన చెల్లింపులు" : "Received Payments"}</span>
              <CheckCircle size={21} />
            </div>

            <h2>₹{totalReceived.toLocaleString("en-IN")}</h2>

            <p>{te ? "విజయవంతంగా అందినవి" : "Successfully received"}</p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>{te ? "పెండింగ్ చెల్లింపులు" : "Pending Payments"}</span>
              <Clock size={21} />
            </div>

            <h2>₹{totalPending.toLocaleString("en-IN")}</h2>

            <p>{te ? "చెల్లింపు కోసం వేచి ఉన్నాయి" : "Awaiting payment"}</p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>{te ? "నెలవారీ ఆదాయం" : "Monthly Revenue"}</span>
              <CalendarDays size={21} />
            </div>

            <h2>₹0</h2>

            <p>
              <ArrowUpRight size={15} />
              {te ? "ప్రస్తుత నెల ఆదాయం" : "Current month revenue"}
            </p>
          </div>

        </section>

        <section className="earnings-chart-card">

          <div className="earnings-section-heading">
            <div>
              <h2>{te ? "నెలవారీ ఆదాయం" : "Monthly Revenue"}</h2>
              <p>
                {te
                  ? "జూలై నుండి డిసెంబర్ వరకు మీ ఆదాయ వివరాలు."
                  : "Your earnings overview from July to December."}
              </p>
            </div>

            <span className="earnings-chart-label">
              {te ? "గత 6 నెలలు" : "Last 6 Months"}
            </span>
          </div>

          <div className="earnings-chart">

            {monthlyEarnings.map((item) => (
              <div className="earnings-chart-column" key={item.month}>

                <span className="earnings-bar-value">
                  ₹{item.amount}
                </span>

                <div className="earnings-bar-area">
                  <div
                    className="earnings-bar"
                    style={{ height: "0%" }}
                  />
                </div>

                <span className="earnings-month">
                  {item.month}
                </span>

              </div>
            ))}

          </div>

        </section>

        <section className="earnings-payment-card">

          <div className="earnings-section-heading">
            <div>
              <h2>{te ? "ఇటీవలి చెల్లింపులు" : "Recent Payments"}</h2>
              <p>
                {te
                  ? "మీ తాజా కస్టమర్ చెల్లింపు వివరాలను చూడండి."
                  : "Check your latest customer payment records."}
              </p>
            </div>
          </div>

          <div className="earnings-table-wrapper">

            <table className="earnings-table">

              <thead>
                <tr>
                  <th>{te ? "చెల్లింపు ID" : "Payment ID"}</th>
                  <th>{te ? "కస్టమర్" : "Customer"}</th>
                  <th>{te ? "ఉత్పత్తి" : "Product"}</th>
                  <th>{te ? "తేదీ" : "Date"}</th>
                  <th>{te ? "మొత్తం" : "Amount"}</th>
                  <th>{te ? "స్థితి" : "Status"}</th>
                </tr>
              </thead>

              <tbody>
                {payments.length === 0 && (
                  <tr>
                    <td colSpan="6" className="earnings-empty">
                      {te
                        ? "చెల్లింపు వివరాలు ఏవీ కనుగొనబడలేదు."
                        : "No payment records found."}
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>

          <p className="earnings-demo-note">
            {te
              ? "కస్టమర్ చెల్లింపులు విజయవంతమైన తర్వాత వాటి వివరాలు ఇక్కడ కనిపిస్తాయి."
              : "Payment records will appear here after successful customer payments."}
          </p>

        </section>

      </main>

    </div>
  );
}

export default Earnings;