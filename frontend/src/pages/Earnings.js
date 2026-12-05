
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

import "../styles/Earnings.css";

function Earnings() {
  const monthlyEarnings = [
    { month: "July", amount: 0 },
    { month: "August", amount: 0 },
    { month: "September", amount: 0 },
    { month: "October", amount: 0 },
    { month: "November", amount: 0 },
    { month: "December", amount: 0 }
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
            <span>Farmer Portal</span>
          </div>
        </Link>

        <div className="earnings-menu-title">MAIN MENU</div>

        <nav className="earnings-nav">
          <Link to="/dashboard" className="earnings-nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/products" className="earnings-nav-link">
            <Package size={19} />
            My Products
          </Link>

          <Link to="/orders" className="earnings-nav-link">
            <ShoppingCart size={19} />
            Orders
          </Link>

          <Link to="/earnings" className="earnings-nav-link active">
            <Wallet size={19} />
            Earnings
          </Link>

          <Link to="/profile" className="earnings-nav-link">
            <User size={19} />
            My Profile
          </Link>
        </nav>

        <div className="earnings-sidebar-bottom">
          <Link to="/login" className="earnings-logout">
            <LogOut size={19} />
            Logout
          </Link>
        </div>
      </aside>

      <main className="earnings-main">

        <header className="earnings-header">
          <div>
            <span className="earnings-breadcrumb">
              Dashboard / Earnings
            </span>

            <h1>My Earnings</h1>

            <p>Track your agricultural business income and payments.</p>
          </div>

          <div className="earnings-header-icon">
            <Wallet size={24} />
          </div>
        </header>

        <section className="earnings-stats">

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>Total Earnings</span>
              <IndianRupee size={21} />
            </div>

            <h2>₹{totalEarnings.toLocaleString("en-IN")}</h2>

            <p>
              <TrendingUp size={15} />
              Total earnings
            </p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>Received Payments</span>
              <CheckCircle size={21} />
            </div>

            <h2>₹{totalReceived.toLocaleString("en-IN")}</h2>

            <p>Successfully received</p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>Pending Payments</span>
              <Clock size={21} />
            </div>

            <h2>₹{totalPending.toLocaleString("en-IN")}</h2>

            <p>Awaiting payment</p>
          </div>

          <div className="earnings-stat-card">
            <div className="earnings-stat-top">
              <span>Monthly Revenue</span>
              <CalendarDays size={21} />
            </div>

            <h2>₹0</h2>

            <p>
              <ArrowUpRight size={15} />
              Current month revenue
            </p>
          </div>

        </section>

        <section className="earnings-chart-card">

          <div className="earnings-section-heading">
            <div>
              <h2>Monthly Revenue</h2>
              <p>Your earnings overview from July to December.</p>
            </div>

            <span className="earnings-chart-label">
              Last 6 Months
            </span>
          </div>

          <div className="earnings-chart">

            {monthlyEarnings.map((item) => (
              <div className="earnings-chart-column" key={item.month}>

                <span className="earnings-bar-value">
                  ₹0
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
              <h2>Recent Payments</h2>
              <p>Check your latest customer payment records.</p>
            </div>
          </div>

          <div className="earnings-table-wrapper">

            <table className="earnings-table">

              <thead>
                <tr>
                  <th>Payment ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {payments.length === 0 && (
                  <tr>
                    <td colSpan="6" className="earnings-empty">
                      No payment records found.
                    </td>
                  </tr>
                )}
              </tbody>

            </table>

          </div>

          <p className="earnings-demo-note">
            Payment records will appear here after successful customer payments.
          </p>

        </section>

      </main>

    </div>
  );
}

export default Earnings;
