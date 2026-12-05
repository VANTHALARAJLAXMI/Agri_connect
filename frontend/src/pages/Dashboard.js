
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
import "../styles/Dashboard.css";

function Dashboard() {
  const navigate = useNavigate();

  const user =
    JSON.parse(localStorage.getItem("agriCurrentUser") || "null") ||
    JSON.parse(sessionStorage.getItem("agriCurrentUser") || "null");

  const handleLogout = () => {
    localStorage.removeItem("agriCurrentUser");
    sessionStorage.removeItem("agriCurrentUser");
    navigate("/login");
  };

  const stats = [
    {
      title: "Total Products",
      value: "0",
      change: "No products added yet",
      icon: <Package />,
      color: "green"
    },
    {
      title: "Active Orders",
      value: "0",
      change: "No active orders",
      icon: <ShoppingCart />,
      color: "orange"
    },
    {
      title: "Total Earnings",
      value: "₹0",
      change: "No earnings yet",
      icon: <Wallet />,
      color: "blue"
    },
    {
      title: "Growth Rate",
      value: "0%",
      change: "Waiting for business activity",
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

        <div className="sidebar-section-title">MAIN MENU</div>

        <nav className="dashboard-nav">
          <Link to="/dashboard" className="dashboard-nav-link active">
            <LayoutDashboard /> Dashboard
          </Link>

          <Link to="/products" className="dashboard-nav-link">
            <Package /> My Products
          </Link>

          <Link to="/orders" className="dashboard-nav-link">
            <ShoppingCart /> My Orders
          </Link>

          <Link to="/earnings" className="dashboard-nav-link">
            <Wallet /> Earnings
          </Link>

          <Link to="/profile" className="dashboard-nav-link">
            <User /> My Profile
          </Link>

          <Link to="/notifications" className="dashboard-nav-link">
            <Bell /> Notifications
          </Link>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help">
            <Leaf />
            <h4>Grow Together!</h4>
            <p>Connect with buyers and grow your farming business.</p>
          </div>

          <button className="sidebar-logout" onClick={handleLogout}>
            <LogOut /> Logout
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-topbar">
          <div>
            <div className="dashboard-breadcrumb">
              <span>Pages</span> / Dashboard
            </div>
            <h2>Farmer Dashboard</h2>
          </div>

          <div className="dashboard-top-actions">
            <Link to="/notifications" className="dashboard-icon-button">
              <Bell />
            </Link>

            <div className="dashboard-user">
              <div className="dashboard-avatar">
                {user?.name?.charAt(0).toUpperCase() ||
                  user?.fullName?.charAt(0).toUpperCase() || "F"}
              </div>
              <div>
                <strong>{user?.name || user?.fullName || "Farmer"}</strong>
                <small>Farmer Account</small>
              </div>
            </div>
          </div>
        </header>

        <section className="dashboard-welcome">
          <div className="welcome-content">
            <span className="welcome-label">
              <Sprout size={16} /> FARMER CONTROL CENTER
            </span>

            <h1>
              Welcome back, {(user?.name || user?.fullName || "Farmer").split(" ")[0]}!
            </h1>

            <p>
              Manage your agricultural business, track your orders
              and connect with buyers in one place.
            </p>

            <Link to="/products" className="welcome-button">
              Explore Products <ArrowUpRight size={18} />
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
                <h3>Recent Activities</h3>
                <p>Your latest farming business updates</p>
              </div>
            </div>

            <div className="activity-list">
              <div className="notification-empty">
                <Clock size={35} />
                <h3>No recent activities</h3>
                <p>Your actual business activities will appear here.</p>
              </div>
            </div>
          </div>

          <div className="dashboard-panel quick-panel">
            <div className="panel-heading">
              <div>
                <h3>Quick Actions</h3>
                <p>Manage your business easily</p>
              </div>
            </div>

            <Link to="/products" className="quick-action">
              <div className="quick-action-icon green">
                <PlusCircle />
              </div>
              <div>
                <h4>Add New Product</h4>
                <p>List your agricultural products</p>
              </div>
              <ArrowUpRight />
            </Link>

            <Link to="/orders" className="quick-action">
              <div className="quick-action-icon orange">
                <ShoppingCart />
              </div>
              <div>
                <h4>Manage Orders</h4>
                <p>Check your customer orders</p>
              </div>
              <ArrowUpRight />
            </Link>

            <Link to="/profile" className="quick-action">
              <div className="quick-action-icon blue">
                <User />
              </div>
              <div>
                <h4>Update Profile</h4>
                <p>Manage your farmer details</p>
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
            <h4>Your Farming Journey Starts Here</h4>
            <p>
              {user?.location || user?.village
                ? `Registered location: ${user.location || user.village}`
                : "Your registered location will appear here."}
            </p>
          </div>
        </section>

        <footer className="dashboard-footer">
          © 2026 AgriConnect. Empowering Farmers. Growing Together.
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
