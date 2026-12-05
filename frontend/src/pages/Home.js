
import React from "react";
import { Link } from "react-router-dom";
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
  const services = [
    {
      icon: <ShoppingBasket />,
      title: "Agri Marketplace",
      description: "Buy and sell fresh agricultural products directly."
    },
    {
      icon: <CloudSun />,
      title: "Weather Updates",
      description: "Get weather information to plan your farming."
    },
    {
      icon: <TrendingUp />,
      title: "Market Prices",
      description: "Check market prices and make better decisions."
    },
    {
      icon: <Truck />,
      title: "Delivery Support",
      description: "Connect farmers and buyers with easy delivery."
    }
  ];

  const products = [
    {
      name: "Fresh Rice",
      category: "Grains",
      price: "₹2,500 / Quintal",
      image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=600"
    },
    {
      name: "Fresh Tomatoes",
      category: "Vegetables",
      price: "₹30 / Kg",
      image: "https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600"
    },
    {
      name: "Organic Wheat",
      category: "Grains",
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
          <Link to="/">Home</Link>
          <a href="#services">Services</a>
          <a href="#products">Marketplace</a>
          <a href="#about">About Us</a>
        </div>

        <div className="nav-actions">
          <Link to="/login" className="nav-login">Login</Link>
          <Link to="/register" className="nav-register">
            Join Now <ArrowRight size={16} />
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
            <Leaf size={16} /> SMART FARMING. BETTER FUTURE.
          </div>

          <h1>
            Growing Together,
            <br />
            <span>Growing Better.</span>
          </h1>

          <p>
            Empowering farmers with technology, market access
            and smart agricultural solutions for a better tomorrow.
          </p>

          <div className="hero-buttons">
            <Link to="/register" className="hero-primary">
              Get Started <ArrowRight size={18} />
            </Link>

            <a href="#services" className="hero-secondary">
              Explore Services
            </a>
          </div>

          <div className="hero-stats">
            <div>
              <h3>500+</h3>
              <span>Farmers</span>
            </div>
            <div>
              <h3>100+</h3>
              <span>Products</span>
            </div>
            <div>
              <h3>50+</h3>
              <span>Villages</span>
            </div>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="services-section" id="services">
        <div className="section-heading">
          <span>WHAT WE OFFER</span>
          <h2>Everything Farmers Need</h2>
          <p>Smart solutions designed to simplify agriculture.</p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => (
            <div className="service-card" key={index}>
              <div className="service-icon">{service.icon}</div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
              <a href="#products">
                Explore <ArrowRight size={15} />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* PRODUCTS */}
      <section className="products-section" id="products">
        <div className="section-heading">
          <span>FARM FRESH PRODUCTS</span>
          <h2>Featured Products</h2>
          <p>Discover quality agricultural products.</p>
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
                <Link to="/marketplace">
                  View Product <ArrowRight size={15} />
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
          <span>ABOUT AGRI CONNECT</span>
          <h2>Technology Meets Agriculture</h2>
          <p>
            Agri Connect connects farmers, buyers and agricultural
            services through one digital platform. Our goal is to
            make farming smarter, easier and more profitable.
          </p>

          <div className="about-features">
            <p><ShieldCheck /> Trusted Platform</p>
            <p><Users /> Farmer Community</p>
            <p><Handshake /> Direct Connections</p>
          </div>

          <Link to="/register" className="about-button">
            Join Our Community <ArrowRight size={17} />
          </Link>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="why-section">
        <div className="section-heading">
          <span>OUR ADVANTAGES</span>
          <h2>Why Choose Agri Connect?</h2>
        </div>

        <div className="why-grid">
          <div>
            <Star />
            <h3>Easy to Use</h3>
            <p>A simple platform for every farmer.</p>
          </div>
          <div>
            <TrendingUp />
            <h3>Better Opportunities</h3>
            <p>Connect with more buyers and markets.</p>
          </div>
          <div>
            <ShieldCheck />
            <h3>Reliable Platform</h3>
            <p>Access agricultural services in one place.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="agri-cta">
        <h2>Let's Build a Better Farming Future</h2>
        <p>Join Agri Connect and grow your opportunities.</p>
        <Link to="/register">
          Join Agri Connect <ArrowRight size={18} />
        </Link>
      </section>

      {/* FOOTER */}
      <footer className="agri-footer">
        <div className="footer-brand">
          <Sprout />
          <h2>AgriConnect</h2>
          <p>Connecting farmers. Empowering agriculture.</p>
        </div>

        <div className="footer-bottom">
          © 2026 Agri Connect. All rights reserved.
        </div>
      </footer>

    </div>
  );
}

export default Home;
