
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
import "../styles/Product.css";

function Products() {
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
    if (window.confirm("Are you sure you want to delete this product?")) {
      setProducts(products.filter((product) => product.id !== id));
    }
  };

  const filteredProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()) ||
    product.category.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="products-page">

      {/* SIDEBAR */}
      <aside className="products-sidebar">
        <Link to="/" className="products-logo">
          <Sprout />
          <span>AgriConnect</span>
        </Link>

        <p className="products-menu-title">MAIN MENU</p>

        <nav className="products-nav">
          <Link to="/dashboard">
            <LayoutDashboard /> Dashboard
          </Link>

          <Link to="/products" className="active">
            <Package /> My Products
          </Link>

          <Link to="/orders">
            <ShoppingCart /> My Orders
          </Link>

          <Link to="/earnings">
            <Wallet /> Earnings
          </Link>

          <Link to="/profile">
            <User /> My Profile
          </Link>
        </nav>

        <div className="products-sidebar-bottom">
          <div className="products-sidebar-help">
            <Leaf />
            <h4>Grow Together!</h4>
            <p>Sell your products and reach more buyers.</p>
          </div>

          <Link to="/login" className="products-logout">
            <LogOut /> Logout
          </Link>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="products-main">

        <header className="products-header">
          <div>
            <p>Pages / My Products</p>
            <h1>My Products</h1>
            <span>Manage and showcase your agricultural products.</span>
          </div>

          <button
            className="add-product-button"
            onClick={() => setShowForm(true)}
          >
            <Plus size={19} /> Add New Product
          </button>
        </header>

        {/* STATS */}
        <section className="products-summary">
          <div>
            <span>Total Products</span>
            <h2>{products.length}</h2>
          </div>

          <div>
            <span>Available Products</span>
            <h2>{products.filter((p) => p.status === "Available").length}</h2>
          </div>

          <div>
            <span>Product Categories</span>
            <h2>{new Set(products.map((p) => p.category)).size}</h2>
          </div>
        </section>

        {/* SEARCH */}
        <section className="products-toolbar">
          <div className="products-search">
            <Search />
            <input
              type="text"
              placeholder="Search products by name or category..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="products-filter-label">
            <Filter size={17} /> All Products
          </div>
        </section>

        {/* PRODUCT LIST */}
        <section className="products-grid">
          {filteredProducts.length > 0 ? (
            filteredProducts.map((product) => (
              <article className="product-card" key={product.id}>
                <div className="product-card-image">
                  <div className="product-placeholder">
                    <Sprout size={54} />
                  </div>

                  <span className="product-status">
                    {product.status}
                  </span>
                </div>

                <div className="product-card-content">
                  <span className="product-category">
                    {product.category}
                  </span>

                  <h3>{product.name}</h3>

                  <div className="product-location">
                    <MapPin size={14} /> {product.location || "Not specified"}
                  </div>

                  <div className="product-card-details">
                    <div>
                      <small>Price</small>
                      <strong>₹{product.price}/{product.unit}</strong>
                    </div>

                    <div>
                      <small>Quantity</small>
                      <strong>{product.quantity} {product.unit}</strong>
                    </div>
                  </div>

                  <div className="product-card-actions">
                    <button
                      className="product-edit-button"
                      onClick={() => handleEdit(product)}
                    >
                      <Edit size={15} /> Edit
                    </button>

                    <button
                      className="product-delete-button"
                      onClick={() => handleDelete(product.id)}
                    >
                      <Trash2 size={15} /> Delete
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <div className="products-empty">
              <Package size={42} />
              <h3>No Products Found</h3>
              <p>Try another search or add a new product.</p>
            </div>
          )}
        </section>

        <footer className="products-footer">
          © 2026 AgriConnect. Empowering Farmers. Growing Together.
        </footer>

      </main>

      {/* ADD / EDIT PRODUCT MODAL */}
      {showForm && (
        <div className="product-modal-overlay">
          <div className="product-modal">

            <div className="product-modal-header">
              <div>
                <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
                <p>Enter your agricultural product details.</p>
              </div>

              <button onClick={closeForm} className="modal-close">
                <X />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="product-form-group">
                <label>Product Name</label>
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Example: Organic Rice"
                  required
                />
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>Category</label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option>Vegetables</option>
                    <option>Fruits</option>
                    <option>Grains</option>
                    <option>Pulses</option>
                    <option>Spices</option>
                    <option>Other</option>
                  </select>
                </div>

                <div className="product-form-group">
                  <label>Status</label>
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                  >
                    <option>Available</option>
                    <option>Out of Stock</option>
                  </select>
                </div>
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    name="price"
                    min="0.01"
                    step="0.01"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="Enter price"
                    required
                  />
                </div>

                <div className="product-form-group">
                  <label>Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    min="0"
                    value={formData.quantity}
                    onChange={handleChange}
                    placeholder="Enter quantity"
                    required
                  />
                </div>
              </div>

              <div className="product-form-row">
                <div className="product-form-group">
                  <label>Unit</label>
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
                  <label>Village / Location</label>
                  <input
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter location"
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
                  Cancel
                </button>

                <button type="submit" className="modal-save">
                  {editingId ? "Update Product" : "Save Product"}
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
