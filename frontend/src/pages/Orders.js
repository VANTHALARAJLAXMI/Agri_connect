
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
  Search,
  CheckCircle,
  Clock,
  Truck,
  XCircle
} from "lucide-react";

import { useLanguage } from "../context/LanguageContext";
import "../styles/Orders.css";

function Orders() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);

  const statusLabels = {
    Pending: te ? "పెండింగ్" : "Pending",
    Processing: te ? "ప్రాసెసింగ్" : "Processing",
    Delivered: te ? "డెలివరీ అయింది" : "Delivered",
    Cancelled: te ? "రద్దు చేయబడింది" : "Cancelled"
  };

  const updateStatus = (id, newStatus) => {
    setOrders((previousOrders) =>
      previousOrders.map((order) =>
        order.id === id
          ? { ...order, status: newStatus }
          : order
      )
    );
  };

  const filteredOrders = orders.filter((order) =>
    `${order.id} ${order.customer} ${order.product}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const getStatusIcon = (status) => {
    if (status === "Delivered") return <CheckCircle size={15} />;
    if (status === "Processing") return <Truck size={15} />;
    if (status === "Cancelled") return <XCircle size={15} />;
    return <Clock size={15} />;
  };

  return (
    <div className="orders-layout">
      <aside className="orders-sidebar">
        <Link to="/dashboard" className="orders-brand">
          <div className="orders-brand-icon">
            <Sprout size={25} />
          </div>
          <div>
            <h2>AgriConnect</h2>
            <span>{te ? "రైతు పోర్టల్" : "Farmer Portal"}</span>
          </div>
        </Link>

        <div className="orders-menu-title">
          {te ? "ప్రధాన మెనూ" : "MAIN MENU"}
        </div>

        <nav className="orders-nav">
          <Link to="/dashboard" className="orders-nav-link">
            <LayoutDashboard size={19} />
            {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="orders-nav-link">
            <Package size={19} />
            {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders" className="orders-nav-link active">
            <ShoppingCart size={19} />
            {te ? "ఆర్డర్లు" : "Orders"}
          </Link>

          <Link to="/earnings" className="orders-nav-link">
            <Wallet size={19} />
            {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/profile" className="orders-nav-link">
            <User size={19} />
            {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>
        </nav>

        <div className="orders-sidebar-bottom">
          <Link to="/login" className="orders-logout">
            <LogOut size={19} />
            {te ? "లాగ్అవుట్" : "Logout"}
          </Link>
        </div>
      </aside>

      <main className="orders-main">
        <header className="orders-header">
          <div>
            <span className="orders-breadcrumb">
              {te ? "డ్యాష్‌బోర్డ్ / ఆర్డర్లు" : "Dashboard / Orders"}
            </span>
            <h1>{te ? "నా ఆర్డర్లు" : "My Orders"}</h1>
            <p>
              {te
                ? "మీ కస్టమర్ ఆర్డర్లను నిర్వహించండి మరియు ట్రాక్ చేయండి."
                : "Manage and track your customer orders."}
            </p>
          </div>

          <div className="orders-header-actions">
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

            <div className="orders-header-icon">
              <ShoppingCart size={23} />
            </div>
          </div>
        </header>

        <section className="orders-stats">
          <div className="orders-stat-card">
            <span>{te ? "మొత్తం ఆర్డర్లు" : "Total Orders"}</span>
            <h2>{orders.length}</h2>
            <ShoppingCart size={23} />
          </div>

          <div className="orders-stat-card">
            <span>{te ? "పెండింగ్" : "Pending"}</span>
            <h2>{orders.filter(o => o.status === "Pending").length}</h2>
            <Clock size={23} />
          </div>

          <div className="orders-stat-card">
            <span>{te ? "ప్రాసెసింగ్" : "Processing"}</span>
            <h2>{orders.filter(o => o.status === "Processing").length}</h2>
            <Truck size={23} />
          </div>

          <div className="orders-stat-card">
            <span>{te ? "డెలివరీ అయినవి" : "Delivered"}</span>
            <h2>{orders.filter(o => o.status === "Delivered").length}</h2>
            <CheckCircle size={23} />
          </div>
        </section>

        <section className="orders-content">
          <div className="orders-content-heading">
            <div>
              <h2>{te ? "ఇటీవలి ఆర్డర్లు" : "Recent Orders"}</h2>
              <p>
                {te
                  ? "మీ కస్టమర్ల ఆర్డర్లను చూడండి మరియు నిర్వహించండి."
                  : "View and manage all your customer orders."}
              </p>
            </div>

            <div className="orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder={te ? "ఆర్డర్లను వెతకండి..." : "Search orders..."}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>{te ? "ఆర్డర్ ఐడి" : "Order ID"}</th>
                  <th>{te ? "కస్టమర్" : "Customer"}</th>
                  <th>{te ? "ఉత్పత్తి" : "Product"}</th>
                  <th>{te ? "తేదీ" : "Date"}</th>
                  <th>{te ? "పరిమాణం" : "Quantity"}</th>
                  <th>{te ? "మొత్తం" : "Amount"}</th>
                  <th>{te ? "స్థితి" : "Status"}</th>
                  <th>{te ? "స్థితిని మార్చండి" : "Update Status"}</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr key={order.id}>
                    <td className="orders-id">{order.id}</td>
                    <td>{order.customer}</td>
                    <td>{order.product}</td>
                    <td>{order.date}</td>
                    <td>{order.quantity}</td>
                    <td className="orders-amount">
                      ₹{order.amount.toLocaleString("en-IN")}
                    </td>
                    <td>
                      <span className={`orders-status ${order.status.toLowerCase()}`}>
                        {getStatusIcon(order.status)}
                        {statusLabels[order.status]}
                      </span>
                    </td>
                    <td>
                      <select
                        className="orders-status-select"
                        value={order.status}
                        onChange={(e) =>
                          updateStatus(order.id, e.target.value)
                        }
                      >
                        <option value="Pending">{statusLabels.Pending}</option>
                        <option value="Processing">{statusLabels.Processing}</option>
                        <option value="Delivered">{statusLabels.Delivered}</option>
                        <option value="Cancelled">{statusLabels.Cancelled}</option>
                      </select>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="8" className="orders-empty">
                      {te ? "ఆర్డర్లు ఏవీ కనుగొనబడలేదు." : "No orders found."}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="orders-note">
            {te
              ? "కస్టమర్లు ఆర్డర్లు చేసినప్పుడు అవి ఇక్కడ కనిపిస్తాయి."
              : "Orders will appear here when customers place orders."}
          </p>
        </section>
      </main>
    </div>
  );
}

export default Orders;
