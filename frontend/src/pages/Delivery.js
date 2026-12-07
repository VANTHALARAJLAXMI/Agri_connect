import React from "react";
import { Link } from "react-router-dom";
import { getSessionUser } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "../styles/ServicePages.css";

function Delivery() {
  const { language } = useLanguage();
  const te = language === "te";
  const user = getSessionUser();
  const orderPath = user ? "/orders" : "/login";

  const steps = te
    ? [
      ["1", "ఆర్డర్ నిర్ధారణ", "కొనుగోలుదారు చేసిన డెమో ఆర్డర్ రైతు ఆర్డర్ జాబితాలో కనిపిస్తుంది."],
      ["2", "సిద్ధం చేయడం", "రైతు ఆర్డర్‌ను ప్రాసెసింగ్‌లో ఉన్నట్లు గుర్తించవచ్చు."],
      ["3", "పూర్తి చేయడం", "డెలివరీ ఏర్పాటైన తర్వాత రైతు ఆర్డర్‌ను పూర్తయినట్లు గుర్తించవచ్చు."]
    ]
    : [
      ["1", "Order confirmation", "A buyer's demo order appears in the farmer's order list."],
      ["2", "Preparing the order", "The farmer can mark the order as processing."],
      ["3", "Marking complete", "After arranging delivery, the farmer can mark the order completed."]
    ];

  return (
    <div className="service-page service-page--delivery">
      <PublicNavbar />
      <main className="service-page-content">
        <section className="service-page-hero">
          <span className="service-page-eyebrow">{te ? "ఆర్డర్ మార్గదర్శకం" : "ORDER GUIDANCE"}</span>
          <h1>{te ? "రైతులు మరియు కొనుగోలుదారుల కోసం డెలివరీ సమాచారం" : "Delivery information for farmers and buyers"}</h1>
          <p>
            {te
              ? "ప్రస్తుతం AgriConnect ఆర్డర్ స్థితిని చూపిస్తుంది; రవాణా లేదా డెలివరీ సంస్థను బుక్ చేయదు."
              : "AgriConnect currently tracks order status; it does not book transport or a delivery provider."}
          </p>
          <div className="service-page-actions">
            <Link to={orderPath} className="service-primary-link">
              {user ? (te ? "నా ఆర్డర్లు" : "View my orders") : (te ? "లాగిన్ చేసి ఆర్డర్లను చూడండి" : "Sign in to view orders")}
            </Link>
            <Link to="/marketplace" className="service-secondary-link">
              {te ? "మార్కెట్‌ప్లేస్ చూడండి" : "Browse marketplace"}
            </Link>
          </div>
        </section>
        <section className="delivery-steps">
          {steps.map(([number, title, description]) => (
            <article className="delivery-step" key={number}>
              <span>{te ? `దశ ${number}` : `STEP ${number}`}</span>
              <h2>{title}</h2>
              <p>{description}</p>
            </article>
          ))}
        </section>
        <p className="service-note">
          {te
            ? "చెల్లింపు మరియు ఆదాయ ప్రదర్శన డెమో కోసం మాత్రమే. నిజమైన చెల్లింపులు లేదా డెలివరీలు ఈ యాప్ ద్వారా నిర్వహించబడవు."
            : "Payments and earnings are demo-only. Real payments or deliveries are not handled by this app."}
        </p>
      </main>
    </div>
  );
}

export default Delivery;
