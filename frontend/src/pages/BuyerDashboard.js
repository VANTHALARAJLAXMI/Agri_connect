import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ClipboardList,
  Search,
  ShoppingBasket,
  ShoppingCart
} from "lucide-react";
import DashboardSidebar from "../components/DashboardSidebar";
import ProductImage from "../components/ProductImage";
import { getAssetUrl, getJson, requestJson, getSessionUser, logoutSession } from "../services/api";
import { useLanguage } from "../context/LanguageContext";

const categories = ["Vegetables", "Fruits", "Grains", "Pulses", "Spices", "Other"];
const emptyFilters = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  minQuantity: "",
  location: ""
};

function BuyerDashboard() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const [view, setView] = useState("marketplace");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [quantities, setQuantities] = useState({});
  const [cart, setCart] = useState([]);
  const [shippingAddress, setShippingAddress] = useState(user?.location || "");
  const [filterForm, setFilterForm] = useState(emptyFilters);
  const [filters, setFilters] = useState(emptyFilters);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const loadRequest = useRef(0);

  const loadData = useCallback(async () => {
    const requestId = ++loadRequest.current;
    setLoading(true);
    setError("");
    try {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") params.set(key, value);
      });
      const query = params.toString();
      const productPath = query
        ? `/api/products?${query}`
        : "/api/products";
      const [productData, orderData] = await Promise.all([
        getJson(productPath),
        getJson("/api/orders")
      ]);
      if (requestId !== loadRequest.current) return;
      setProducts(productData.products);
      setOrders(orderData.orders);
    } catch (loadError) {
      if (requestId === loadRequest.current) setError(loadError.message);
    } finally {
      if (requestId === loadRequest.current) setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadData();
    return () => {
      loadRequest.current += 1;
    };
  }, [loadData]);

  const addToCart = (product) => {
    setError("");
    const quantity = Number(quantities[product._id] || 1);
    if (!Number.isInteger(quantity) || quantity < 1) {
      setError(te ? "చెల్లుబాటు అయ్యే పరిమాణాన్ని ఎంచుకోండి." : "Choose a valid quantity.");
      return;
    }
    const alreadyAdded = cart.find((item) => item.product._id === product._id)?.quantity || 0;
    if (alreadyAdded + quantity > product.quantity) {
      setError(te ? "అందుబాటులో ఉన్న స్టాక్ కంటే ఎక్కువ ఎంచుకున్నారు." : "Cart quantity exceeds available stock.");
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => item.product._id === product._id);
      if (existing) {
        return current.map((item) => item.product._id === product._id
          ? { ...item, quantity: item.quantity + quantity }
          : item);
      }
      return [...current, { product, quantity }];
    });
    setMessage(te ? "ఉత్పత్తి కార్ట్‌లో చేర్చబడింది." : "Product added to your cart.");
  };

  const checkout = async () => {
    setError("");
    setMessage("");
    const completed = [];
    try {
      for (const item of cart) {
        await requestJson("/api/orders", {
          method: "POST",
          body: {
            productId: item.product._id,
            quantity: item.quantity,
            shippingAddress
          }
        });
        completed.push(item.product._id);
      }
      setCart([]);
      setView("orders");
      setMessage(te
        ? "ఆర్డర్లు నిర్ధారించబడ్డాయి. ఇది డెమో చెల్లింపు మాత్రమే."
        : "Orders confirmed. This is demo checkout only; no real payment was taken.");
      await loadData();
    } catch (orderError) {
      setCart((current) => current.filter(
        (item) => !completed.includes(item.product._id)
      ));
      const failureMessage = completed.length
        ? `${completed.length} item(s) were placed; remaining cart items were not checked out. ${orderError.message}`
        : orderError.message;
      await loadData();
      setError(failureMessage);
    }
  };

  const logout = async () => {
    setError("");
    try {
      await logoutSession();
      window.location.assign("/login");
    } catch (logoutError) {
      setError(logoutError.message);
    }
  };

  const updateFilter = (key, value) => {
    setFilterForm((current) => ({ ...current, [key]: value }));
  };

  const applyFilters = (event) => {
    event.preventDefault();
    setFilters(Object.fromEntries(
      Object.entries(filterForm).map(([key, value]) => [key, value.trim()])
    ));
  };

  const resetFilters = () => {
    setFilterForm(emptyFilters);
    setFilters(emptyFilters);
  };

  const dashboardItems = [
    {
      key: "marketplace",
      label: te ? "మార్కెట్‌ప్లేస్" : "Marketplace",
      icon: ShoppingBasket
    },
    {
      key: "cart",
      label: te ? "నా కార్ట్" : "My Cart",
      icon: ShoppingCart,
      count: cart.reduce((total, item) => total + item.quantity, 0)
    },
    {
      key: "orders",
      label: te ? "నా ఆర్డర్లు" : "My Orders",
      icon: ClipboardList,
      count: orders.filter((order) => order.orderStatus === "confirmed").length
    }
  ];

  return (
    <main className="buyer-page">
      <div className="role-dashboard">
        <DashboardSidebar
          roleLabel={te ? "కొనుగోలుదారు" : "Buyer"}
          userName={user?.name}
          userEmail={user?.email}
          items={dashboardItems}
          activeItem={view}
          onSelect={setView}
          onLogout={logout}
          logoutLabel={te ? "లాగ్అవుట్" : "Log out"}
        />
        <div className="role-dashboard-content buyer-dashboard-content">
          <header className="buyer-header">
            <div>
              <p>{te ? "కొనుగోలుదారు డ్యాష్‌బోర్డ్" : "BUYER DASHBOARD"}</p>
              <h1>{te ? `నమస్కారం, ${user?.name || ""}` : `Hello, ${user?.name || "Buyer"}`}</h1>
              <span>
                {te
                  ? "రైతుల తాజా ఉత్పత్తులను చూడండి మరియు కొనండి."
                  : "Browse fresh products listed directly by farmers."}
              </span>
            </div>
            <div className="buyer-header-actions">
              <div className="language-switch" role="group" aria-label="Choose language">
                <button
                  type="button"
                  className={!te ? "active" : ""}
                  aria-pressed={!te}
                  onClick={() => changeLanguage("en")}
                >
                  EN
                </button>
                <button
                  type="button"
                  className={te ? "active" : ""}
                  aria-pressed={te}
                  onClick={() => changeLanguage("te")}
                >
                  తెలుగు
                </button>
              </div>
            </div>
          </header>

          {message && <p role="status" className="buyer-success-message">{message}</p>}
          {error && <p role="alert" className="buyer-error-message">{error}</p>}

          {view === "marketplace" && (
            <section className="buyer-marketplace-panel">
              <div className="buyer-section-heading">
                <h2>{te ? "రైతుల ఉత్పత్తులు" : "Products from farmers"}</h2>
                {!loading && <span>{products.length} {te ? "ఉత్పత్తులు" : "listings"}</span>}
              </div>
              <form className="buyer-toolbar" onSubmit={applyFilters}>
                <label className="buyer-filter-field">
                  {te ? "పంటను వెతకండి" : "Search crops"}
                  <input
                    type="search"
                    value={filterForm.search}
                    onChange={(event) => updateFilter("search", event.target.value)}
                    placeholder={te ? "ఉదా: టమాటా" : "e.g. tomatoes"}
                  />
                </label>
                <label className="buyer-filter-field">
                  {te ? "వర్గం" : "Category"}
                  <select value={filterForm.category} onChange={(event) => updateFilter("category", event.target.value)}>
                    <option value="">{te ? "అన్ని వర్గాలు" : "All categories"}</option>
                    {categories.map((category) => <option value={category} key={category}>{category}</option>)}
                  </select>
                </label>
                <label className="buyer-filter-field">
                  {te ? "కనిష్ఠ ధర (₹)" : "Min price (₹)"}
                  <input type="number" min="0" step="0.01" value={filterForm.minPrice} onChange={(event) => updateFilter("minPrice", event.target.value)} />
                </label>
                <label className="buyer-filter-field">
                  {te ? "గరిష్ఠ ధర (₹)" : "Max price (₹)"}
                  <input type="number" min="0" step="0.01" value={filterForm.maxPrice} onChange={(event) => updateFilter("maxPrice", event.target.value)} />
                </label>
                <label className="buyer-filter-field">
                  {te ? "కనిష్ఠ స్టాక్" : "Min stock"}
                  <input type="number" min="1" step="1" value={filterForm.minQuantity} onChange={(event) => updateFilter("minQuantity", event.target.value)} />
                </label>
                <label className="buyer-filter-field">
                  {te ? "ప్రాంతం" : "Location"}
                  <input value={filterForm.location} onChange={(event) => updateFilter("location", event.target.value)} placeholder={te ? "గ్రామం / జిల్లా" : "Village or district"} />
                </label>
                <button type="submit" className="buyer-filter-submit">
                  <Search size={16} aria-hidden="true" />
                  {te ? "వెతకండి" : "Apply filters"}
                </button>
                <button type="button" className="buyer-filter-reset" onClick={resetFilters}>
                  {te ? "తొలగించు" : "Reset"}
                </button>
              </form>

              <label className="buyer-address-field">
                {te ? "డెలివరీ చిరునామా" : "Delivery address"}
                <input required value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} />
              </label>
              {loading && <p role="status">{te ? "లోడ్ అవుతోంది…" : "Loading products…"}</p>}
              {!loading && products.length === 0 && (
                <p className="buyer-empty-state">
                  {te ? "ఈ ఫిల్టర్‌లకు సరిపోయే ఉత్పత్తులు లేవు." : "No products match these filters. Try changing or resetting them."}
                </p>
              )}
              <div className="buyer-product-grid">
                {products.map((product) => (
                  <article key={product._id} className="buyer-product-card">
                    <ProductImage
                      className="buyer-product-image"
                      src={product.image ? getAssetUrl(product.image) : ""}
                      alt={product.name}
                      fallbackLabel={product.category || (te ? "ఫోటో అందుబాటులో లేదు" : "Photo unavailable")}
                    />
                    <span className="buyer-product-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.description || (te ? "వివరణ అందుబాటులో లేదు." : "No description provided.")}</p>
                    <p>{te ? "రైతు" : "Farmer"}: {product.seller?.name || "Farmer"}</p>
                    <p>{te ? "ప్రాంతం" : "Location"}: {product.location}</p>
                    <strong>₹{product.price} / {product.unit}</strong>
                    <p>{te ? "స్టాక్" : "Available"}: {product.quantity} {product.unit}</p>
                    <label className="buyer-quantity-field">
                      {te ? "పరిమాణం" : "Quantity"}
                      <input
                        type="number"
                        min="1"
                        max={product.quantity}
                        value={quantities[product._id] || 1}
                        onChange={(event) => setQuantities((current) => ({
                          ...current,
                          [product._id]: event.target.value
                        }))}
                      />
                    </label>
                    <button
                      type="button"
                      className="buyer-add-button"
                      onClick={() => addToCart(product)}
                    >
                      {te ? "కార్ట్‌లో చేర్చండి" : "Add to cart"}
                    </button>
                  </article>
                ))}
              </div>
            </section>
          )}

          {view === "cart" && (
            <section className="buyer-cart-card">
              <div className="buyer-section-heading">
                <h2>{te ? "మీ కార్ట్" : "Your cart"}</h2>
                <span>{cart.length} {te ? "వస్తువులు" : "items"}</span>
              </div>
              {cart.length === 0 && (
                <p className="buyer-empty-state">
                  {te ? "మీ కార్ట్ ఖాళీగా ఉంది." : "Your cart is empty. Browse the marketplace to add products."}
                </p>
              )}
              {cart.map((item) => (
                <p key={item.product._id} className="buyer-cart-row">
                  <span>{item.product.name} · {item.quantity} {item.product.unit} · ₹{(item.quantity * item.product.price).toFixed(2)}</span>
                  <button type="button" onClick={() => setCart((current) => current.filter(
                    (entry) => entry.product._id !== item.product._id
                  ))}>
                    {te ? "తొలగించు" : "Remove"}
                  </button>
                </p>
              ))}
              {cart.length > 0 && (
                <>
                  <label className="buyer-address-field">
                    {te ? "డెలివరీ చిరునామా" : "Delivery address"}
                    <input required value={shippingAddress} onChange={(event) => setShippingAddress(event.target.value)} />
                  </label>
                  <strong className="buyer-cart-total">
                    {te ? "మొత్తం" : "Total"}: ₹{cart.reduce(
                      (total, item) => total + item.quantity * item.product.price,
                      0
                    ).toFixed(2)}
                  </strong>
                  <p><small>{te
                    ? "డెమో చెల్లింపు మాత్రమే; నిజమైన డబ్బు బదిలీ చేయబడదు."
                    : "Demo payment only. No real money is transferred."}</small></p>
                  <button type="button" className="buyer-add-button buyer-checkout-button" onClick={checkout} disabled={!shippingAddress.trim()}>
                    {te ? "డెమో చెక్అవుట్" : "Checkout (demo)"}
                  </button>
                </>
              )}
            </section>
          )}

          {view === "orders" && (
            <section className="buyer-orders-card">
              <div className="buyer-section-heading">
                <h2>{te ? "మీ ఇటీవలి ఆర్డర్లు" : "Your orders"}</h2>
                <span>{orders.length} {te ? "ఆర్డర్లు" : "orders"}</span>
              </div>
              {orders.length === 0
                ? <p className="buyer-empty-state">{te ? "ఇంకా ఆర్డర్లు లేవు." : "No orders yet. Your purchases will appear here."}</p>
                : <div className="buyer-orders-list">
                  {orders.map((order) => (
                    <article className="buyer-order-row" key={order._id}>
                      <div>
                        <strong>{order.productName}</strong>
                        <p>{order.quantity} {order.unit} · ₹{order.totalAmount} · {new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="buyer-order-status">{order.orderStatus}</span>
                    </article>
                  ))}
                </div>}
            </section>
          )}
        </div>
      </div>
    </main>
  );
}

export default BuyerDashboard;
