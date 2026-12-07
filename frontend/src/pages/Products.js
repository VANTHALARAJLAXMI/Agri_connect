
import React, { useEffect, useState } from "react";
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
import ProductImage from "../components/ProductImage";
import { useLanguage } from "../context/LanguageContext";
import { getAssetUrl, getJson, requestJson, logoutSession } from "../services/api";
import "../styles/Product.css";

function Products() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const handleLogout = async () => {
    setLoadError("");
    try {
      await logoutSession();
      window.location.assign("/login");
    } catch (logoutError) {
      setLoadError(logoutError.message);
    }
  };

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
  const reviewStatuses = {
    pending: te ? "సమీక్షలో ఉంది" : "Pending review",
    approved: te ? "ఆమోదించబడింది" : "Approved",
    rejected: te ? "తిరస్కరించబడింది" : "Rejected"
  };

  const loadProducts = async () => {
    try {
      setLoadError("");
      const result = await getJson("/api/products/mine");
      setProducts(result.products.map((product) => ({
        ...product,
        id: product._id,
        status: product.isActive && product.quantity > 0
          ? "Available"
          : "Out of Stock"
      })));
    } catch (error) {
      setLoadError(error.message);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  useEffect(() => () => {
    if (
      imagePreview.startsWith("blob:") &&
      typeof URL.revokeObjectURL === "function"
    ) {
      URL.revokeObjectURL(imagePreview);
    }
  }, [imagePreview]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setLoadError(te
        ? "JPG, PNG లేదా WebP ఫోటోను ఎంచుకోండి."
        : "Choose a JPG, PNG, or WebP photo.");
      e.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setLoadError(te
        ? "ఫోటో పరిమాణం 5 MB లేదా అంతకంటే తక్కువగా ఉండాలి."
        : "The photo must be 5 MB or smaller.");
      e.target.value = "";
      return;
    }
    setLoadError("");
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const openNewProductForm = () => {
    setImageFile(null);
    setImagePreview("");
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!editingId && !imageFile) {
      setLoadError(te
        ? "ఉత్పత్తి ఫోటోను అప్‌లోడ్ చేయండి."
        : "Upload a product photo before saving.");
      return;
    }
    setSaving(true);
    setLoadError("");
    try {
      const payload = new FormData();
      payload.append("name", formData.name);
      payload.append("category", formData.category);
      payload.append("price", String(Number(formData.price)));
      payload.append("quantity", String(Number(formData.quantity)));
      payload.append("unit", formData.unit);
      payload.append("location", formData.location);
      if (imageFile) payload.append("image", imageFile);
      await requestJson(
        editingId ? `/api/products/${editingId}` : "/api/products",
        { method: editingId ? "PATCH" : "POST", body: payload }
      );
      await loadProducts();
      closeForm();
    } catch (error) {
      setLoadError(error.message);
    } finally {
      setSaving(false);
    }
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
    setImageFile(null);
    setImagePreview("");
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
    setImageFile(null);
    setImagePreview(product.image ? getAssetUrl(product.image) : "");

    setEditingId(product.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm(te
      ? "ఈ ఉత్పత్తిని తొలగించాలనుకుంటున్నారా?"
      : "Are you sure you want to delete this product?"
    )) {
      try {
        await requestJson(`/api/products/${id}`, { method: "DELETE" });
        await loadProducts();
      } catch (error) {
        setLoadError(error.message);
      }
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
          <Link to="/marketplace">
            <ShoppingCart /> {te ? "కొనుగోలుదారుల మార్కెట్" : "Buyer Marketplace"}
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

          <button type="button" className="products-logout" onClick={handleLogout}>
            <LogOut /> {te ? "లాగ్అవుట్" : "Logout"}
          </button>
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
              onClick={openNewProductForm}
            >
              <Plus size={19} />
              {te ? "కొత్త ఉత్పత్తిని జోడించండి" : "Add New Product"}
            </button>
          </div>
        </header>
        {loadError && <p role="alert" className="products-error">{loadError}</p>}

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
                  {product.image
                    ? <ProductImage
                      src={getAssetUrl(product.image)}
                      alt={product.name}
                      fallbackLabel={te ? "ఫోటో అందుబాటులో లేదు" : "Photo unavailable"}
                    />
                    : (
                      <div className="product-placeholder">
                        <Sprout size={54} />
                      </div>
                    )}

                  <span className="product-status">
                    {statuses[product.status]}
                  </span>
                  <span className={`product-review-status ${product.reviewStatus || "approved"}`}>
                    {reviewStatuses[product.reviewStatus || "approved"]}
                  </span>
                </div>

                <div className="product-card-content">
                  <span className="product-category">
                    {categories[product.category] || product.category}
                  </span>

                  <h3>{product.name}</h3>
                  {product.reviewStatus === "rejected" && product.reviewNote && (
                    <p className="product-review-note">
                      {te ? "காரணம்" : "Review note"}: {product.reviewNote}
                    </p>
                  )}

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
                    className="agri-select"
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
                    min="1"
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
                    className="agri-select"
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

              <div className="product-form-group">
                <label htmlFor="product-image">
                  {te ? "ఉత్పత్తి ఫోటో (తప్పనిసరి)" : "Product Photo (required)"}
                </label>
                <input
                  id="product-image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                  required={!editingId && !imagePreview}
                />
                <small className="product-image-help">
                  {te
                    ? "JPG, PNG లేదా WebP; గరిష్ఠ పరిమాణం 5 MB."
                    : "JPG, PNG, or WebP; maximum file size 5 MB."}
                </small>
                {imagePreview && (
                  <ProductImage
                    className="product-image-preview"
                    src={imagePreview}
                    alt={te ? "ఉత్పత్తి ఫోటో ప్రివ్యూ" : "Product photo preview"}
                    fallbackLabel={te ? "ఫోటో ప్రివ్యూ అందుబాటులో లేదు" : "Photo preview unavailable"}
                  />
                )}
              </div>

              <div className="product-modal-actions">
                <button
                  type="button"
                  className="modal-cancel"
                  onClick={closeForm}
                >
                  {te ? "రద్దు చేయండి" : "Cancel"}
                </button>

                <button type="submit" className="modal-save" disabled={saving}>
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
