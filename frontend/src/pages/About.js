import React from "react";
import { Link } from "react-router-dom";
import { Handshake, ShieldCheck, Sprout, Users } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "../styles/ServicePages.css";

function About() {
  const { language } = useLanguage();
  const te = language === "te";
  const features = te
    ? [
      [ShieldCheck, "నమ్మకమైన వేదిక", "రైతులు మరియు కొనుగోలుదారుల కోసం స్పష్టమైన, సరళమైన డిజిటల్ సాధనాలు."],
      [Users, "రైతుల సమాజం", "రైతులు తమ ఉత్పత్తులను ఎక్కువ మంది కొనుగోలుదారులకు పరిచయం చేయగలరు."],
      [Handshake, "నేరుగా అనుసంధానం", "స్థానిక వ్యవసాయ ఉత్పత్తుల కోసం రైతులు, కొనుగోలుదారులను కలుపుతుంది."]
    ]
    : [
      [ShieldCheck, "A trusted platform", "Clear, simple digital tools for farmers and buyers."],
      [Users, "A farming community", "Farmers can introduce their products to more buyers."],
      [Handshake, "Direct connections", "Connect farmers and buyers around local agricultural products."]
    ];

  return (
    <div className="service-page service-page--about">
      <PublicNavbar />
      <main className="service-page-content">
        <section className="service-page-hero">
          <span className="service-page-eyebrow">{te ? "అగ్రికనెక్ట్ గురించి" : "ABOUT AGRICONNECT"}</span>
          <h1>{te ? "రైతులు, కొనుగోలుదారులు ఒకే వేదికపై" : "Farmers and buyers, connected in one place"}</h1>
          <p>
            {te
              ? "AgriConnect వ్యవసాయ ఉత్పత్తులు, మార్కెట్ సమాచారం మరియు సేవలను సులభంగా చేరువ చేసే వేదిక."
              : "AgriConnect brings agricultural products, market information and useful services together in one accessible place."}
          </p>
          <div className="service-page-actions">
            <Link to="/services" className="service-primary-link">
              {te ? "సేవలను అన్వేషించండి" : "Explore services"}
            </Link>
            <Link to="/register" className="service-secondary-link">
              {te ? "చేరండి" : "Join AgriConnect"}
            </Link>
          </div>
        </section>
        <section className="service-page-grid">
          {features.map(([Icon, title, description]) => (
            <article className="service-page-card" key={title}>
              <div className="service-page-card-icon"><Icon /></div>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </section>
        <div className="service-note">
          <Sprout size={18} />{" "}
          {te
            ? "కొనుగోలు మరియు ఆదాయ ఫీచర్లు ప్రస్తుతం డెమో మోడ్‌లో ఉన్నాయి."
            : "Marketplace checkout and earnings are currently in demo mode."}
        </div>
      </main>
    </div>
  );
}

export default About;
