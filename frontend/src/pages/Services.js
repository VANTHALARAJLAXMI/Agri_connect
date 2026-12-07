import React from "react";
import { ArrowRight, CloudSun, ShoppingBasket, Truck } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "../styles/ServicePages.css";

function Services() {
  const { language } = useLanguage();
  const te = language === "te";
  const services = [
    {
      icon: <ShoppingBasket />,
      title: te ? "వ్యవసాయ మార్కెట్" : "Agri Marketplace",
      description: te
        ? "రైతులు జాబితా చేసిన ఉత్పత్తులను చూడండి; కొనుగోలు చేయడానికి సైన్ ఇన్ చేయండి."
        : "Browse farmer-listed products and sign in when you are ready to buy.",
      path: "/marketplace",
      image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=80",
      imageAlt: te ? "తాజా కూరగాయలు మరియు పండ్లు" : "Fresh vegetables and fruit"
    },
    {
      icon: <CloudSun />,
      title: te ? "వాతావరణ సమాచారం" : "Weather Updates",
      description: te
        ? "మీ ప్రాంతానికి సంబంధించిన ప్రస్తుత వాతావరణం మరియు వారపు సూచనను చూడండి."
        : "Check current conditions and a seven-day forecast for your area.",
      path: "/weather",
      image: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=900&q=80",
      imageAlt: te ? "పచ్చని వ్యవసాయ భూమి" : "Green agricultural fields"
    },
    {
      icon: <Truck />,
      title: te ? "డెలివరీ సహాయం" : "Delivery Support",
      description: te
        ? "ఆర్డర్ స్థితి మరియు డెలివరీ ప్రక్రియ గురించి తెలుసుకోండి."
        : "Learn how order status and delivery coordination currently work.",
      path: "/delivery",
      image: "https://images.unsplash.com/photo-1601584115197-04ecc0da31d7?auto=format&fit=crop&w=900&q=80",
      imageAlt: te ? "వ్యవసాయ ఉత్పత్తుల రవాణా" : "Transport for agricultural goods"
    }
  ];

  return (
    <div className="service-page service-page--services">
      <PublicNavbar />
      <main className="service-page-content">
        <section className="service-page-hero">
          <span className="service-page-eyebrow">{te ? "అగ్రికనెక్ట్ సేవలు" : "AGRICONNECT SERVICES"}</span>
          <h1>{te ? "మీ వ్యవసాయానికి అవసరమైన సేవలను ఎంచుకోండి" : "Choose a service for your farming needs"}</h1>
          <p>
            {te
              ? "ప్రతి సేవకు ప్రత్యేక పేజీ ఉంది. వివరాలు మరియు అందుబాటులో ఉన్న సాధనాలను చూడటానికి సేవను ఎంచుకోండి."
              : "Each service has its own page. Choose one to see its details and available tools."}
          </p>
        </section>

        <section className="service-page-grid" aria-label={te ? "సేవలు" : "Services"}>
          {services.map((service) => (
            <Link className="service-page-card" to={service.path} key={service.path}>
              <div className="service-page-card-image">
                <img src={service.image} alt={service.imageAlt} loading="lazy" />
              </div>
              <div className="service-page-card-icon">{service.icon}</div>
              <h2>{service.title}</h2>
              <p>{service.description}</p>
              <span>{te ? "సేవను తెరవండి" : "Open service"} <ArrowRight size={15} /></span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}

export default Services;
