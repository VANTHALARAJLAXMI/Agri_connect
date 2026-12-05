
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

import "../styles/Orders.css";

function Orders() {
  const [search, setSearch] = useState("");
  const [orders, setOrders] = useState([]);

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
            <span>Farmer Portal</span>
          </div>
        </Link>

        <div className="orders-menu-title">MAIN MENU</div>

        <nav className="orders-nav">
          <Link to="/dashboard" className="orders-nav-link">
            <LayoutDashboard size={19} />
            Dashboard
          </Link>

          <Link to="/products" className="orders-nav-link">
            <Package size={19} />
            My Products
          </Link>

          <Link to="/orders" className="orders-nav-link active">
            <ShoppingCart size={19} />
            Orders
          </Link>

          <Link to="/earnings" className="orders-nav-link">
            <Wallet size={19} />
            Earnings
          </Link>

          <Link to="/profile" className="orders-nav-link">
            <User size={19} />
            My Profile
          </Link>
        </nav>

        <div className="orders-sidebar-bottom">
          <Link to="/login" className="orders-logout">
            <LogOut size={19} />
            Logout
          </Link>
        </div>
      </aside>

      <main className="orders-main">
        <header className="orders-header">
          <div>
            <span className="orders-breadcrumb">Dashboard / Orders</span>
            <h1>My Orders</h1>
            <p>Manage and track your customer orders.</p>
          </div>

          <div className="orders-header-icon">
            <ShoppingCart size={23} />
          </div>
        </header>

        <section className="orders-stats">
          <div className="orders-stat-card">
            <span>Total Orders</span>
            <h2>{orders.length}</h2>
            <ShoppingCart size={23} />
          </div>

          <div className="orders-stat-card">
            <span>Pending</span>
            <h2>{orders.filter(o => o.status === "Pending").length}</h2>
            <Clock size={23} />
          </div>

          <div className="orders-stat-card">
            <span>Processing</span>
            <h2>{orders.filter(o => o.status === "Processing").length}</h2>
            <Truck size={23} />
          </div>

          <div className="orders-stat-card">
            <span>Delivered</span>
            <h2>{orders.filter(o => o.status === "Delivered").length}</h2>
            <CheckCircle size={23} />
          </div>
        </section>

        <section className="orders-content">
          <div className="orders-content-heading">
            <div>
              <h2>Recent Orders</h2>
              <p>View and manage all your customer orders.</p>
            </div>

            <div className="orders-search">
              <Search size={18} />
              <input
                type="text"
                placeholder="Search orders..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="orders-table-wrapper">
            <table className="orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Product</th>
                  <th>Date</th>
                  <th>Quantity</th>
                  <th>Amount</th>
                  <th>Status</th>
                  <th>Update Status</th>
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
                        {order.status}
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
                        <option value="Pending">Pending</option>
                        <option value="Processing">Processing</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </td>
                  </tr>
                ))}

                {filteredOrders.length === 0 && (
                  <tr>
                    <td colSpan="8" className="orders-empty">
                      No orders found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <p className="orders-note">
            Orders will appear here when customers place orders.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Orders;
