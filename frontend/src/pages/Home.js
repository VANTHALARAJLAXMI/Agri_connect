
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import {
  Sprout,
  TrendingUp,
  ShieldCheck,
  ArrowRight,
  Leaf,
  Star
} from "lucide-react";
import "../styles/Home.css";
import ProductImage from "../components/ProductImage";
import { getAssetUrl, getJson } from "../services/api";
import PublicNavbar from "../components/PublicNavbar";

function Home() {
  const { language } = useLanguage();
  const te = language === "te";
  const [products, setProducts] = useState([]);
  const [productError, setProductError] = useState("");

  useEffect(() => {
    getJson("/api/products")
      .then(({ products: rows }) => setProducts(rows))
      .catch((error) => setProductError(error.message));
  }, []);

  return (
    <div className="agri-home">
      <PublicNavbar />

      {/* HERO */}
      <section className="agri-hero">
        <div className="hero-overlay"></div>

        <div className="hero-content">
          <div className="hero-badge">
            <Leaf size={16} />
            {te ? "స్మార్ట్ వ్యవసాయం. మెరుగైన భవిష్యత్తు." : "SMART FARMING. BETTER FUTURE."}
          </div>

          <h1>
            {te ? "కలిసి ఎదుగుదాం," : "Growing Together,"}
            <br />
            <span>{te ? "మెరుగైన భవిష్యత్తు సాధిద్దాం." : "Growing Better."}</span>
          </h1>

          <p>
            {te
              ? "సాంకేతికత, మార్కెట్ అవకాశాలు మరియు ఆధునిక వ్యవసాయ పరిష్కారాలతో రైతులను శక్తివంతం చేద్దాం."
              : "Empowering farmers with technology, market access and smart agricultural solutions for a better tomorrow."}
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary">
              {te ? "ప్రారంభించండి" : "Get Started"} <ArrowRight size={18} />
            </Link>

            <Link to="/services" className="hero-secondary">
              {te ? "సేవలను చూడండి" : "Explore Services"}
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <h3>{products.length}</h3>
              <span>{te ? "జాబితా చేసిన ఉత్పత్తులు" : "Products listed"}</span>
              {productError && <p role="alert">{productError}</p>}
            </div>
            <div>
              <h3>36</h3>
              <span>{te ? "రాష్ట్రాలు / కేంద్రపాలిత ప్రాంతాలు" : "States / UTs"}</span>
            </div>
            <div>
              <h3>4</h3>
              <span>{te ? "ఖాతా రకాలు" : "Account types"}</span>
            </div>
          </div>
        </div>
      </section>

      {products.length > 0 && (
        <section className="featured-products">
          <div className="featured-products-heading">
            <div>
              <span>{te ? "రైతుల నుంచి తాజా ఉత్పత్తులు" : "FRESH FROM FARMERS"}</span>
              <h2>{te ? "ఇటీవలి జాబితాలు" : "Recently listed produce"}</h2>
            </div>
            <Link to="/marketplace">
              {te ? "అన్ని ఉత్పత్తులు" : "View marketplace"} <ArrowRight size={17} />
            </Link>
          </div>
          <div className="featured-products-grid">
            {products.slice(0, 3).map((product) => (
              <article className="featured-product-card" key={product._id}>
                <ProductImage
                  src={product.image ? getAssetUrl(product.image) : ""}
                  alt={product.name}
                  fallbackLabel={te ? "ఫోటో అందుబాటులో లేదు" : "Photo unavailable"}
                />
                <div>
                  <span>{product.category}</span>
                  <h3>{product.name}</h3>
                  <p>{product.location}</p>
                  <strong>₹{Number(product.price).toLocaleString("en-IN")} / {product.unit}</strong>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* WHY CHOOSE US */}
      <section className="why-section">
        <div className="section-heading">
          <span>{te ? "మా ప్రత్యేకతలు" : "OUR ADVANTAGES"}</span>
          <h2>{te ? "అగ్రి కనెక్ట్ ఎందుకు?" : "Why Choose Agri Connect?"}</h2>
        </div>

        <div className="why-grid">
          <div>
            <Star />
            <h3>{te ? "ఉపయోగించడం సులభం" : "Easy to Use"}</h3>
            <p>{te ? "ప్రతి రైతు సులభంగా ఉపయోగించగల వేదిక." : "A simple platform for every farmer."}</p>
          </div>
          <div>
            <TrendingUp />
            <h3>{te ? "మెరుగైన అవకాశాలు" : "Better Opportunities"}</h3>
            <p>{te ? "ఎక్కువ మంది కొనుగోలుదారులు మరియు మార్కెట్లతో అనుసంధానం." : "Connect with more buyers and markets."}</p>
          </div>
          <div>
            <ShieldCheck />
            <h3>{te ? "నమ్మకమైన వేదిక" : "Reliable Platform"}</h3>
            <p>{te ? "వ్యవసాయ సేవలన్నీ ఒకే చోట పొందండి." : "Access agricultural services in one place."}</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="agri-cta">
        <h2>
          {te ? "మెరుగైన వ్యవసాయ భవిష్యత్తును నిర్మిద్దాం" : "Let's Build a Better Farming Future"}
        </h2>
        <p>
          {te ? "Agri Connect లో చేరి మీ అవకాశాలను పెంచుకోండి." : "Join Agri Connect and grow your opportunities."}
        </p>
        <Link to="/register">
          {te ? "అగ్రి కనెక్ట్‌లో చేరండి" : "Join Agri Connect"} <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="agri-footer">
        <div className="footer-brand">
          <Sprout />
          <h2>AgriConnect</h2>
          <p>
            {te
              ? "రైతులను కలుపుతూ. వ్యవసాయాన్ని బలోపేతం చేస్తూ."
              : "Connecting farmers. Empowering agriculture."}
          </p>
        </div>

        <div className="footer-bottom">
          © 2026 Agri Connect. {te ? "అన్ని హక్కులు ప్రత్యేకించబడ్డాయి." : "All rights reserved."}
        </div>
      </footer>

    </div>
  );
}

export default Home;
