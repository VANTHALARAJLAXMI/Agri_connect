
import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import {
  Sprout,
  ShoppingBasket,
  CloudSun,
  TrendingUp,
  ShieldCheck,
  Truck,
  ArrowRight,
  Menu,
  Leaf,
  Users,
  Handshake,
  Star
} from "lucide-react";
import "../styles/Home.css";

function Home() {
  const { language, changeLanguage } = useLanguage();
  const te = language === "te";

  const services = [
    {
      icon: <ShoppingBasket />,
      title: te ? "వ్యవసాయ మార్కెట్" : "Agri Marketplace",
      description: te
        ? "తాజా వ్యవసాయ ఉత్పత్తులను నేరుగా కొనండి మరియు అమ్మండి."
        : "Buy and sell fresh agricultural products directly."
    },
    {
      icon: <CloudSun />,
      title: te ? "వాతావరణ సమాచారం" : "Weather Updates",
      description: te
        ? "వ్యవసాయ ప్రణాళిక కోసం వాతావరణ సమాచారాన్ని పొందండి."
        : "Get weather information to plan your farming."
    },
    {
      icon: <TrendingUp />,
      title: te ? "మార్కెట్ ధరలు" : "Market Prices",
      description: te
        ? "మార్కెట్ ధరలను తెలుసుకొని మంచి నిర్ణయాలు తీసుకోండి."
        : "Check market prices and make better decisions."
    },
    {
      icon: <Truck />,
      title: te ? "డెలివరీ సహాయం" : "Delivery Support",
      description: te
        ? "రైతులు మరియు కొనుగోలుదారులను డెలివరీతో కలపండి."
        : "Connect farmers and buyers with easy delivery."
    }
  ];

  const products = [
    {
      name: te ? "తాజా బియ్యం" : "Fresh Rice",
      category: te ? "ధాన్యాలు" : "Grains",
      price: "₹2,500 / Quintal",
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"
    },
    {
      name: te ? "తాజా టమోటాలు" : "Fresh Tomatoes",
      category: te ? "కూరగాయలు" : "Vegetables",
      price: "₹30 / Kg",
      image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600"
    },
    {
      name: te ? "సేంద్రీయ గోధుమలు" : "Organic Wheat",
      category: te ? "ధాన్యాలు" : "Grains",
      price: "₹2,400 / Quintal",
      image: "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=600"
    }
  ];

  return (
    <div className="agri-home">

      {/* NAVBAR */}
      <nav className="agri-navbar">
        <Link to="/" className="agri-logo">
          <div className="logo-icon"><Sprout /></div>
          <span>Agri<span>Connect</span></span>
        </Link>

        <div className="nav-links">
          <Link to="/">{te ? "హోమ్" : "Home"}</Link>
          <a href="#services">{te ? "సేవలు" : "Services"}</a>
          <a href="#products">{te ? "మార్కెట్" : "Marketplace"}</a>
          <a href="#about">{te ? "మా గురించి" : "About Us"}</a>
        </div>

        <div className="nav-actions">
          <div className="home-language-switch">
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

          <Link to="/login" className="nav-login">
            {te ? "లాగిన్" : "Login"}
          </Link>

          <Link to="/register" className="nav-register">
            {te ? "చేరండి" : "Join Now"} <ArrowRight size={16} />
          </Link>
        </div>

        <button className="mobile-menu" aria-label="Menu">
          <Menu />
        </button>
      </nav>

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

            <a href="#services" className="hero-secondary">
              {te ? "సేవలను చూడండి" : "Explore Services"}
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <h3>500+</h3>
              <span>{te ? "రైతులు" : "Farmers"}</span>
            </div>
            <div>
              <h3>100+</h3>
              <span>{te ? "ఉత్పత్తులు" : "Products"}</span>
            </div>
            <div>
              <h3>50+</h3>
              <span>{te ? "గ్రామాలు" : "Villages"}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services-section" id="services">
        <div className="section-heading">
          <span>{te ? "మేము అందించే సేవలు" : "WHAT WE OFFER"}</span>
          <h2>{te ? "రైతులకు అవసరమైన అన్ని సేవలు" : "Everything Farmers Need"}</h2>
          <p>
            {te
              ? "వ్యవసాయాన్ని సులభతరం చేసే ఆధునిక పరిష్కారాలు."
              : "Smart solutions designed to simplify agriculture."}
          </p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <div className="service-card" key={index}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#products">
                {te ? "చూడండి" : "Explore"} <ArrowRight size={15} />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="section-heading">
          <span>{te ? "తాజా వ్యవసాయ ఉత్పత్తులు" : "FARM FRESH PRODUCTS"}</span>
          <h2>{te ? "ప్రత్యేక ఉత్పత్తులు" : "Featured Products"}</h2>
          <p>
            {te
              ? "నాణ్యమైన వ్యవసాయ ఉత్పత్తులను కనుగొనండి."
              : "Discover quality agricultural products."}
          </p>
        </div>

        <div className="products-grid">
          {products.map((product, index) => (
            <div className="product-card" key={index}>
              <div className="product-image">
                <img src={product.image} alt={product.name} />
                <span>{product.category}</span>
              </div>

              <div className="product-info">
                <h3>{product.name}</h3>
                <strong>{product.price}</strong>
                <Link to="/products">
                  {te ? "ఉత్పత్తిని చూడండి" : "View Product"} <ArrowRight size={15} />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ABOUT */}
      <section className="about-section" id="about">
        <div className="about-image">
          <img
            src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=1000"
            alt="Green agricultural farm"
          />
        </div>

        <div className="about-content">
          <span>{te ? "అగ్రి కనెక్ట్ గురించి" : "ABOUT AGRI CONNECT"}</span>
          <h2>
            {te ? "సాంకేతికతతో వ్యవసాయం" : "Technology Meets Agriculture"}
          </h2>
          <p>
            {te
              ? "Agri Connect రైతులు, కొనుగోలుదారులు మరియు వ్యవసాయ సేవలను ఒకే డిజిటల్ వేదికపై కలుపుతుంది. వ్యవసాయాన్ని సులభంగా, ఆధునికంగా మరియు లాభదాయకంగా మార్చడం మా లక్ష్యం."
              : "Agri Connect connects farmers, buyers and agricultural services through one digital platform. Our goal is to make farming smarter, easier and more profitable."}
          </p>

          <div className="about-features">
            <p><ShieldCheck /> {te ? "నమ్మకమైన వేదిక" : "Trusted Platform"}</p>
            <p><Users /> {te ? "రైతుల సంఘం" : "Farmer Community"}</p>
            <p><Handshake /> {te ? "నేరుగా అనుసంధానం" : "Direct Connections"}</p>
          </div>

          <Link to="/register" className="about-button">
            {te ? "మా సంఘంలో చేరండి" : "Join Our Community"} <ArrowRight size={17} />
          </Link>
        </div>
      </section>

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
