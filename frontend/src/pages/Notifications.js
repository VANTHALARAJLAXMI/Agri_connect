
import React, { useState } from "react";
import {
  Bell,
  ShoppingBag,
  CreditCard,
  Package,
  CheckCircle,
  Trash2,
} from "lucide-react";
import { Link } from "react-router-dom";
import "../styles/Notifications.css";

function Notifications() {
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
        <p>Farmer Portal</p>

        <nav>
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/products">My Products</Link>
          <Link to="/orders">Orders</Link>
          <Link to="/earnings">Earnings</Link>
          <Link to="/profile">Profile</Link>
          <Link to="/notifications" className="active">
            Notifications
          </Link>
        </nav>

        <Link to="/login" className="notification-logout">
          Logout
        </Link>
      </aside>

      <main className="notifications-main">

        <div className="notification-header">
          <div>
            <h1>Notifications</h1>
            <p>Stay updated with your farming activities.</p>
          </div>

          <div className="notification-bell">
            <Bell size={25} />
            {unreadCount > 0 && <span>{unreadCount}</span>}
          </div>
        </div>

        <div className="notification-summary">
          <div>
            <h3>{notifications.length}</h3>
            <p>Total Notifications</p>
          </div>

          <div>
            <h3>{unreadCount}</h3>
            <p>Unread Notifications</p>
          </div>
        </div>

        <div className="notification-list-header">
          <h2>Recent Notifications</h2>
          <button onClick={markAllRead}>Mark all as read</button>
        </div>

        <div className="notification-list">

          {notifications.length === 0 ? (
            <div className="notification-empty">
              <Bell size={40} />
              <h3>No notifications yet</h3>
              <p>New activity notifications will appear here.</p>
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
                    title="Delete notification"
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
          You are viewing all your notifications.
        </div>

      </main>
    </div>
  );
}

export default Notifications;
