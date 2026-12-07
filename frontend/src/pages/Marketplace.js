import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAssetUrl, getJson, getSessionUser } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import ProductImage from "../components/ProductImage";
import "../styles/ServicePages.css";

function Marketplace() {
  const { language } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJson("/api/products")
      .then(({ products: rows }) => setProducts(rows))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  const purchasePath = user?.role === "buyer" ? "/buyer" : "/login";

  return (
    <div className="service-page service-page--marketplace">
      <PublicNavbar />
      <main className="service-page-content">
        <section className="service-page-hero">
          <span className="service-page-eyebrow">{te ? "రైతుల నుంచి నేరుగా" : "DIRECT FROM FARMERS"}</span>
          <h1>{te ? "వ్యవసాయ మార్కెట్‌ప్లేస్" : "Agricultural Marketplace"}</h1>
          <p>
            {te
              ? "స్థానిక రైతులు జాబితా చేసిన తాజా ఉత్పత్తులను చూడండి."
              : "Browse fresh products listed by local farmers."}
          </p>
        </section>

        {error && <p className="service-alert" role="alert">{error}</p>}
        {loading && <p role="status">{te ? "ఉత్పత్తులు లోడ్ అవుతున్నాయి..." : "Loading products..."}</p>}
        {!loading && !error && products.length === 0 && (
          <p>{te ? "ఇంకా ఉత్పత్తులు జాబితా చేయలేదు." : "No products have been listed yet."}</p>
        )}

        <section className="marketplace-page-grid">
          {products.map((product) => (
            <article className="marketplace-page-card" key={product._id}>
              <ProductImage
                className="marketplace-product-image"
                src={product.image
                  ? getAssetUrl(product.image)
                  : product.category === "Vegetables" || product.category === "Fruits"
                    ? "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80"
                    : "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80"}
                alt={product.name}
                fallbackLabel={te ? "ఫోటో అందుబాటులో లేదు" : "Photo unavailable"}
              />
              <div className="marketplace-page-card-body">
                <span className="service-page-eyebrow">{product.category}</span>
                <h2>{product.name}</h2>
                <p>{te ? "రైతు" : "Farmer"}: {product.seller?.name || (te ? "అగ్రికనెక్ట్ రైతు" : "AgriConnect farmer")}</p>
                <p>{te ? "అందుబాటులో ఉన్న పరిమాణం" : "Available quantity"}: {product.quantity} {product.unit}</p>
                <strong className="marketplace-page-price">₹{Number(product.price).toLocaleString("en-IN")} / {product.unit}</strong>
                <Link className="service-primary-link" to={purchasePath}>
                  {user?.role === "buyer"
                    ? (te ? "కొనుగోలు చేయండి" : "Continue to buy")
                    : (te ? "కొనుగోలు చేయడానికి లాగిన్" : "Sign in to buy")}
                </Link>
              </div>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}

export default Marketplace;
