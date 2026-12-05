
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
  Plus,
  Search,
  Filter,
  X,
  Trash2,
  Edit,
  Leaf,
  MapPin
} from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "../styles/Product.css";

function Products() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: "",
    category: "Vegetables",
    price: "",
    quantity: "",
    unit: "kg",
    location: "",
    status: "Available"
  });

  const categories = {
    Vegetables: te ? "కూరగాయలు" : "Vegetables",
    Fruits: te ? "పండ్లు" : "Fruits",
    Grains: te ? "ధాన్యాలు" : "Grains",
    Pulses: te ? "పప్పుధాన్యాలు" : "Pulses",
    Spices: te ? "సుగంధ ద్రవ్యాలు" : "Spices",
    Other: te ? "ఇతరాలు" : "Other"
  };

  const statuses = {
    Available: te ? "అందుబాటులో ఉంది" : "Available",
    "Out of Stock": te ? "స్టాక్ లేదు" : "Out of Stock"
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    const newProduct = {
      ...formData,
      id: editingId || Date.now(),
      price: Number(formData.price),
      quantity: Number(formData.quantity)
    };

    if (editingId) {
      setProducts(products.map((product) =>
        product.id === editingId ? newProduct : product
      ));
    } else {
      setProducts([...products, newProduct]);
    }

    closeForm();
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setFormData({
      name: "",
      category: "Vegetables",
      price: "",
      quantity: "",
      unit: "kg",
      location: "",
      status: "Available"
    });
  };

  const handleEdit = (product) => {
    setFormData({
      name: product.name,
      category: product.category,
      price: product.price,
      quantity: product.quantity,
      unit: product.unit,
      location: product.location,
      status: product.status
    });

    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm(te
      ? "ఈ ఉత్పత్తిని తొలగించాలనుకుంటున్నారా?"
      : "Are you sure you want to delete this product?"
    )) {
      setProducts(products.filter((product) => product.id !== id));
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="products-page">
      <aside className="products-sidebar">
        <Link to="/" className="products-logo">
          <Sprout />
          <span>AgriConnect</span>
        </Link>

        <p className="products-menu-title">
          {te ? "ప్రధాన మెనూ" : "MAIN MENU"}
        </p>

        <nav className="products-nav">
          <Link to="/dashboard">
            <LayoutDashboard /> {te ? "డ్యాష్‌బోర్డ్" : "Dashboard"}
          </Link>

          <Link to="/products" className="active">
            <Package /> {te ? "నా ఉత్పత్తులు" : "My Products"}
          </Link>

          <Link to="/orders">
            <ShoppingCart /> {te ? "నా ఆర్డర్లు" : "My Orders"}
          </Link>

          <Link to="/earnings">
            <Wallet /> {te ? "ఆదాయం" : "Earnings"}
          </Link>

          <Link to="/profile">
            <User /> {te ? "నా ప్రొఫైల్" : "My Profile"}
          </Link>
        </nav>

        <div className="products-sidebar-bottom">
          <div className="products-sidebar-help">
            <Leaf />
            <h4>{te ? "కలిసి ఎదుగుదాం!" : "Grow Together!"}</h4>
            <p>
              {te
                ? "మీ ఉత్పత్తులను అమ్మి మరిన్ని కొనుగోలుదారులను చేరుకోండి."
                : "Sell your products and reach more buyers."}
            </p>
          </div>

          <Link to="/login" className="products-logout">
            <LogOut /> {te ? "లాగ్అవుట్" : "Logout"}
          </Link>
        </div>
      </aside>

      <main className="products-main">
        <header className="products-header">
          <div>
            <p>
              {te ? "పేజీలు / నా ఉత్పత్తులు" : "Pages / My Products"}
            </p>
            <h1>{te ? "నా ఉత్పత్తులు" : "My Products"}</h1>
            <span>
              {te
                ? "మీ వ్యవసాయ ఉత్పత్తులను నిర్వహించండి మరియు ప్రదర్శించండి."
                : "Manage and showcase your agricultural products."}
            </span>
          </div>

          <div className="products-header-actions">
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

            <button
              className="add-product-button"
              onClick={() => setShowForm(true)}
            >
              <Plus size={19} />
              {te ? "కొత్త ఉత్పత్తిని జోడించండి" : "Add New Product"}
            </button>
          </div>
        </header>

        <section className="products-summary">
          <div>
            <span>{te ? "మొత్తం ఉత్పత్తులు" : "Total Products"}</span>
            <h2>{products.length}</h2>
          </div>

          <div>
            <span>{te ? "అందుబాటులో ఉన్నవి" : "Available Products"}</span>
            <h2>
              {products.filter((p) => p.status === "Available").length}
            </h2>
          </div>

          <div>
            <span>{te ? "ఉత్పత్తుల రకాలు" : "Product Categories"}</span>
            <h2>{new Set(products.map((p) => p.category)).size}</h2>
          </div>
        </section>

        <section className="products-toolbar">
          <div className="products-search">
            <Search />
            <input
              type="text"
              placeholder={
                te
                  ? "పేరు లేదా రకం ద్వారా ఉత్పత్తులను వెతకండి..."
                  : "Search products by name or category..."
              }
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="products-filter-label">
            <Filter size={17} /> {te ? "అన్ని ఉత్పత్తులు" : "All Products"}
          </div>
        </section>

        <section className="products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-card-image">
                  <div className="product-placeholder">
                    <Sprout size={54} />
                  </div>

                  <span className="product-status">
                    {statuses[product.status]}
                  </span>
                </div>

                <div className="product-card-content">
                  <span className="product-category">
                    {categories[product.category] || product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <div className="product-location">
                    <MapPin size={14} />
                    {product.location || (te ? "పేర్కొనలేదు" : "Not specified")}
                  </div>

                  <div className="product-card-details">
                    <div>
                      <small>{te ? "ధర" : "Price"}</small>
                      <strong>₹{product.price}/{product.unit}</strong>
                    </div>

                    <div>
                      <small>{te ? "పరిమాణం" : "Quantity"}</small>
                      <strong>{product.quantity} {product.unit}</strong>
                    </div>
                  </div>

                  <div className="product-card-actions">
                    <button
                      className="product-edit-button"
                      onClick={() => handleEdit(product)}
                    >
                      <Edit size={15} /> {te ? "మార్చండి" : "Edit"}
                    </button>

                    <button
                      className="product-delete-button"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 size={15} /> {te ? "తొలగించండి" : "Delete"}
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="products-empty">
              <Package size={42} />
              <h3>
                {te ? "ఉత్పత్తులు కనుగొనబడలేదు" : "No Products Found"}
              </h3>
              <p>
                {te
                  ? "మరొక పదంతో వెతకండి లేదా కొత్త ఉత్పత్తిని జోడించండి."
                  : "Try another search or add a new product."}
              </p>
            </div>
          )}
        </section>

        <footer className="products-footer">
          © 2026 AgriConnect.{" "}
          {te
            ? "రైతులకు సాధికారత. కలిసి అభివృద్ధి చెందుదాం."
            : "Empowering Farmers. Growing Together."}
        </footer>
      </main>

      {showForm && (
        <div className="product-modal-overlay">
          <div className="product-modal">
            <div className="product-modal-header">
              <div>
                <h2>
                  {editingId
                    ? (te ? "ఉత్పత్తిని మార్చండి" : "Edit Product")
                    : (te ? "కొత్త ఉత్పత్తిని జోడించండి" : "Add New Product")}
                </h2>
                <p>
                  {te
                    ? "మీ వ్యవసాయ ఉత్పత్తి వివరాలను నమోదు చేయండి."
                    : "Enter your agricultural product details."}
                </p>
              </div>

              <button onClick={closeForm} className="modal-close">
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-group">
                <label>{te ? "ఉత్పత్తి పేరు" : "Product Name"}</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder={te ? "ఉదా: సేంద్రియ బియ్యం" : "Example: Organic Rice"}
                  required
                />
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>{te ? "వర్గం" : "Category"}</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="Vegetables">{categories.Vegetables}</option>
                    <option value="Fruits">{categories.Fruits}</option>
                    <option value="Grains">{categories.Grains}</option>
                    <option value="Pulses">{categories.Pulses}</option>
                    <option value="Spices">{categories.Spices}</option>
                    <option value="Other">{categories.Other}</option>
                  </select>
                </div>

                <div className="product-form-group">
                  <label>{te ? "స్థితి" : "Status"}</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option value="Available">{statuses.Available}</option>
                    <option value="Out of Stock">{statuses["Out of Stock"]}</option>
                  </select>
                </div>
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>{te ? "ధర (₹)" : "Price (₹)"}</label>
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder={te ? "ధర నమోదు చేయండి" : "Enter price"}
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>{te ? "పరిమాణం" : "Quantity"}</label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder={te ? "పరిమాణం నమోదు చేయండి" : "Enter quantity"}
                    required
                  />
                </div>
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>{te ? "కొలత యూనిట్" : "Unit"}</label>
                  <select
                    name="unit"
                    value={formData.unit}
                    onChange={handleChange}
                  >
                    <option value="kg">Kilogram (kg)</option>
                    <option value="quintal">Quintal</option>
                    <option value="ton">Ton</option>
                    <option value="piece">Piece</option>
                    <option value="dozen">Dozen</option>
                  </select>
                </div>

                <div className="product-form-group">
                  <label>{te ? "గ్రామం / ప్రాంతం" : "Village / Location"}</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder={te ? "ప్రాంతం నమోదు చేయండి" : "Enter location"}
                    required
                  />
                </div>
              </div>

              <div className="product-modal-actions">
                <button
                  type="button"
                  className="modal-cancel"
                  onClick={closeForm}
                >
                  {te ? "రద్దు చేయండి" : "Cancel"}
                </button>

                <button type="submit" className="modal-save">
                  {editingId
                    ? (te ? "ఉత్పత్తిని అప్‌డేట్ చేయండి" : "Update Product")
                    : (te ? "ఉత్పత్తిని సేవ్ చేయండి" : "Save Product")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Products;
