import React, { useState } from "react";
import {
  Bell,
  ShoppingBag,
  CreditCard,
  Package,
  CheckCircle,
  Trash2
} from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { getSessionUser } from "../services/api";
import "../styles/Notifications.css";

function Notifications() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();

  const [notifications, setNotifications] = useState([]);

  const markAllRead = () => {
    setNotifications(prev =>
      prev.map(item => ({ ...item, unread: false }))
    );
  };

  const deleteNotification = (id) => {
    setNotifications(prev =>
      prev.filter(item => item.id !== id)
    );
  };

  const unreadCount = notifications.filter(item => item.unread).length;

  const getIcon = (type) => {
    if (type === "order") return <ShoppingBag />;
    if (type === "payment") return <CreditCard />;
    return <Package />;
  };

  return (
    <div className="notifications-page">

      <aside className="notification-sidebar">
        <h2>🌱 AgriConnect</h2>
        <p>{te ? "రైతు పోర్టల్" : "Farmer Portal"}</p>

        <nav>
          <Link to="/dashboard">
            {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products">
            {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders">
            {te ? "ఆర్డర్లు" : "Orders"}
          </Link>

          {user?.role === "farmer" && (
            <Link to="/earnings">
              {te ? "ఆదాయం" : "Earnings"}
            </Link>
          )}

          <Link to="/profile">
            {te ? "ప్రొఫైల్" : "Profile"}
          </Link>

          <Link to="/notifications" className="active">
            {te ? "నోటిఫికేషన్లు" : "Notifications"}
          </Link>
        </nav>

        <Link to="/login" className="notification-logout">
          {te ? "లాగ్అవుట్" : "Logout"}
        </Link>
      </aside>

      <main className="notifications-main">

        <div className="notification-header">
          <div>
            <h1>
              {te ? "నోటిఫికేషన్లు" : "Notifications"}
            </h1>

            <p>
              {te
                ? "మీ వ్యవసాయ కార్యకలాపాల తాజా సమాచారాన్ని తెలుసుకోండి."
                : "Stay updated with your farming activities."}
            </p>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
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

            <div className="notification-bell">
              <Bell size={25} />
              {unreadCount > 0 && <span>{unreadCount}</span>}
            </div>
          </div>
        </div>

        <div className="notification-summary">
          <div>
            <h3>{notifications.length}</h3>
            <p>
              {te ? "మొత్తం నోటిఫికేషన్లు" : "Total Notifications"}
            </p>
          </div>

          <div>
            <h3>{unreadCount}</h3>
            <p>
              {te ? "చదవని నోటిఫికేషన్లు" : "Unread Notifications"}
            </p>
          </div>
        </div>

        <div className="notification-list-header">
          <h2>
            {te ? "ఇటీవలి నోటిఫికేషన్లు" : "Recent Notifications"}
          </h2>

          <button onClick={markAllRead}>
            {te ? "అన్నింటినీ చదివినట్లుగా గుర్తించండి" : "Mark all as read"}
          </button>
        </div>

        <div className="notification-list">

          {notifications.length === 0 ? (
            <div className="notification-empty">
              <Bell size={40} />

              <h3>
                {te ? "ఇంకా నోటిఫికేషన్లు లేవు" : "No notifications yet"}
              </h3>

              <p>
                {te
                  ? "కొత్త కార్యకలాపాల నోటిఫికేషన్లు ఇక్కడ కనిపిస్తాయి."
                  : "New activity notifications will appear here."}
              </p>
            </div>
          ) : (
            notifications.map(item => (
              <div
                className={`notification-item ${item.unread ? "unread" : ""}`}
                key={item.id}
              >
                <div className={`notification-icon ${item.type}`}>
                  {getIcon(item.type)}
                </div>

                <div className="notification-content">
                  <h3>{item.title}</h3>
                  <p>{item.message}</p>
                  <small>{item.time}</small>
                </div>

                <div className="notification-actions">
                  {item.unread && (
                    <span className="unread-dot"></span>
                  )}

                  <button
                    onClick={() => deleteNotification(item.id)}
                    title={te ? "నోటిఫికేషన్ తొలగించండి" : "Delete notification"}
                    aria-label={te ? "నోటిఫికేషన్ తొలగించండి" : "Delete notification"}
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}

        </div>

        <div className="notification-footer">
          <CheckCircle size={18} />
          {te
            ? "మీరు అన్ని నోటిఫికేషన్లను చూస్తున్నారు."
            : "You are viewing all your notifications."}
        </div>

      </main>
    </div>
  );
}

export default Notifications;