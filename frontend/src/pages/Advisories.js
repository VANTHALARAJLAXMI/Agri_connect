import React, { useEffect, useState } from "react";
import { getJson } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "../styles/OfficerDashboard.css";

function Advisories() {
  const { language } = useLanguage();
  const te = language === "te";
  const [advisories, setAdvisories] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getJson("/api/advisories")
      .then(({ advisories: rows }) => setAdvisories(rows))
      .catch((loadError) => setError(loadError.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="officer-page officer-advisories-page">
      <PublicNavbar />
      <div className="officer-page-content">
        <header className="officer-heading">
          <span>{te ? "వ్యవసాయ అధికారి సూచనలు" : "AGRICULTURE OFFICER GUIDANCE"}</span>
          <h1>{te ? "రైతుల కోసం వ్యవసాయ సూచనలు" : "Agricultural advisories for farmers"}</h1>
          <p>{te ? "వ్యవసాయ అధికారులు ప్రచురించిన మార్గదర్శకాలు." : "Guidance published by agriculture officers."}</p>
        </header>
        {error && <p className="officer-alert" role="alert">{error}</p>}
        {loading && <p role="status">{te ? "సూచనలు లోడ్ అవుతున్నాయి..." : "Loading advisories..."}</p>}
        {!loading && !error && advisories.length === 0 && (
          <p className="officer-empty">{te ? "ఇంకా సూచనలు ప్రచురించలేదు." : "No advisories have been published yet."}</p>
        )}
        <section className="officer-advisory-grid">
          {advisories.map((advisory) => (
            <article className="officer-advisory-card" key={advisory._id}>
              <span>{advisory.cropName}</span>
              <h2>{advisory.title}</h2>
              <p>{advisory.body}</p>
              <small>
                {te ? "వ్యవసాయ అధికారి" : "Agriculture officer"}: {advisory.author?.name || "AgriConnect"}
                {" · "}
                {new Date(advisory.createdAt).toLocaleDateString(te ? "te-IN" : "en-IN")}
              </small>
            </article>
          ))}
        </section>
      </div>
    </main>
  );
}

export default Advisories;
