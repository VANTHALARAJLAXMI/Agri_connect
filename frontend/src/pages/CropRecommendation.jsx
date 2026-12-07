
import React, { useState } from "react";
import "./CropRecommendation.css";

const soilTypes = [
  "Black Soil",
  "Red Soil",
  "Sandy Soil",
  "Clay Soil",
  "Loamy Soil",
  "Alluvial Soil",
];

const seasons = ["Kharif", "Rabi", "Zaid"];

const cropData = {
  "Black Soil": {
    Kharif: ["Cotton", "Soybean", "Maize"],
    Rabi: ["Wheat", "Gram", "Safflower"],
    Zaid: ["Watermelon", "Muskmelon"],
  },
  "Red Soil": {
    Kharif: ["Groundnut", "Millets", "Cotton"],
    Rabi: ["Chickpea", "Mustard"],
    Zaid: ["Watermelon", "Cucumber"],
  },
  "Sandy Soil": {
    Kharif: ["Pearl Millet", "Groundnut"],
    Rabi: ["Barley", "Mustard"],
    Zaid: ["Watermelon", "Cucumber"],
  },
  "Clay Soil": {
    Kharif: ["Rice", "Jute"],
    Rabi: ["Wheat", "Lentils"],
    Zaid: ["Rice", "Vegetables"],
  },
  "Loamy Soil": {
    Kharif: ["Maize", "Rice", "Soybean"],
    Rabi: ["Wheat", "Potato", "Peas"],
    Zaid: ["Cucumber", "Watermelon"],
  },
  "Alluvial Soil": {
    Kharif: ["Rice", "Sugarcane", "Maize"],
    Rabi: ["Wheat", "Mustard", "Peas"],
    Zaid: ["Cucumber", "Vegetables"],
  },
};

const translations = {
  en: {
    title: "🌱 Crop Recommendation",
    description: "Find suitable crops for your agricultural land",
    portal: "Agriculture Portal",
    details: "Enter Farming Details",
    subtitle: "Select your soil type and farming season.",
    location: "Location / Village",
    locationPlaceholder: "Enter your village or district",
    soil: "Soil Type",
    selectSoil: "Select Soil Type",
    season: "Farming Season",
    selectSeason: "Select Season",
    button: "Get Crop Recommendations",
    loadingButton: "Finding Crops...",
    resultTitle: "🌾 Recommended Crops",
    resultSubtitle: "Suitable crop suggestions based on your selection.",
    analyzing: "Analyzing your details...",
    suggested: "Suggested crop for",
    seasonWord: "season",
    demo: "Demo suggestions only. Confirm suitability with local agricultural experts before planting.",
    empty: "Select your farming details to view crop suggestions.",
    error: "Please fill all required fields.",
    soils: {
      "Black Soil": "Black Soil",
      "Red Soil": "Red Soil",
      "Sandy Soil": "Sandy Soil",
      "Clay Soil": "Clay Soil",
      "Loamy Soil": "Loamy Soil",
      "Alluvial Soil": "Alluvial Soil",
    },
    seasons: {
      Kharif: "Kharif",
      Rabi: "Rabi",
      Zaid: "Zaid",
    },
  },

  te: {
    title: "🌱 పంటల సిఫార్సులు",
    description: "మీ వ్యవసాయ భూమికి సరిపోయే పంటలను తెలుసుకోండి",
    portal: "వ్యవసాయ పోర్టల్",
    details: "వ్యవసాయ వివరాలను నమోదు చేయండి",
    subtitle: "మీ నేల రకం మరియు సాగు కాలాన్ని ఎంచుకోండి.",
    location: "ప్రాంతం / గ్రామం",
    locationPlaceholder: "మీ గ్రామం లేదా జిల్లాను నమోదు చేయండి",
    soil: "నేల రకం",
    selectSoil: "నేల రకాన్ని ఎంచుకోండి",
    season: "సాగు కాలం",
    selectSeason: "సాగు కాలాన్ని ఎంచుకోండి",
    button: "పంటల సిఫార్సులు పొందండి",
    loadingButton: "పంటలను పరిశీలిస్తున్నాము...",
    resultTitle: "🌾 సిఫార్సు చేయబడిన పంటలు",
    resultSubtitle: "మీరు ఎంచుకున్న వివరాల ఆధారంగా పంటల సూచనలు.",
    analyzing: "మీ వివరాలను పరిశీలిస్తున్నాము...",
    suggested: "ఈ పంట",
    seasonWord: "కాలానికి సూచించబడింది",
    demo: "ఇవి డెమో సూచనలు మాత్రమే. పంట వేయడానికి ముందు స్థానిక వ్యవసాయ నిపుణులను సంప్రదించండి.",
    empty: "పంటల సూచనలు చూడటానికి మీ వ్యవసాయ వివరాలను ఎంచుకోండి.",
    error: "దయచేసి అవసరమైన అన్ని వివరాలను నమోదు చేయండి.",
    soils: {
      "Black Soil": "నల్ల నేల",
      "Red Soil": "ఎర్ర నేల",
      "Sandy Soil": "ఇసుక నేల",
      "Clay Soil": "బంకమట్టి నేల",
      "Loamy Soil": "లోమీ నేల",
      "Alluvial Soil": "ఒండ్రు నేల",
    },
    seasons: {
      Kharif: "ఖరీఫ్",
      Rabi: "రబీ",
      Zaid: "జైద్",
    },
  },
};

function CropRecommendation({ language = "en" }) {
  const t = translations[language] || translations.en;

  const [soil, setSoil] = useState("");
  const [season, setSeason] = useState("");
  const [location, setLocation] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRecommend = (e) => {
    e.preventDefault();

    setError("");
    setResults([]);

    if (!soil || !season || !location.trim()) {
      setError(t.error);
      return;
    }

    setLoading(true);

    // Temporary frontend demo recommendation.
    // Backend API integration can be added later.
    setTimeout(() => {
      setResults(cropData[soil]?.[season] || []);
      setLoading(false);
    }, 700);
  };

  return (
    <div className="crop-page">
      <header className="crop-header">
        <div>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
        </div>
        <span className="live-badge">{t.portal}</span>
      </header>

      <div className="crop-layout">
        <section className="crop-form-card">
          <h2>{t.details}</h2>

          <p className="subtitle">{t.subtitle}</p>

          <form onSubmit={handleRecommend}>
            <label>{t.location}</label>

            <input
              type="text"
              placeholder={t.locationPlaceholder}
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />

            <label>{t.soil}</label>

            <select
              value={soil}
              onChange={(e) => setSoil(e.target.value)}
              required
            >
              <option value="">{t.selectSoil}</option>

              {soilTypes.map((type) => (
                <option key={type} value={type}>
                  {t.soils[type]}
                </option>
              ))}
            </select>

            <label>{t.season}</label>

            <select
              value={season}
              onChange={(e) => setSeason(e.target.value)}
              required
            >
              <option value="">{t.selectSeason}</option>

              {seasons.map((item) => (
                <option key={item} value={item}>
                  {t.seasons[item]}
                </option>
              ))}
            </select>

            {error && (
              <p className="crop-error">{error}</p>
            )}

            <button type="submit" disabled={loading}>
              {loading ? t.loadingButton : t.button}
            </button>
          </form>
        </section>

        <section className="crop-result-card">
          <h2>{t.resultTitle}</h2>

          <p className="subtitle">{t.resultSubtitle}</p>

          {loading ? (
            <div className="empty-result">
              {t.analyzing}
            </div>
          ) : results.length > 0 ? (
            <div className="crop-results">
              {results.map((crop, index) => (
                <div className="crop-item" key={crop}>
                  <span className="crop-number">
                    {index + 1}
                  </span>

                  <div>
                    <h3>{crop}</h3>

                    <p>
                      {t.suggested} {t.seasons[season]} {t.seasonWord}
                    </p>
                  </div>

                  <span>🌱</span>
                </div>
              ))}

              <p className="demo-note">{t.demo}</p>
            </div>
          ) : (
            <div className="empty-result">
              <span>🌿</span>
              <p>{t.empty}</p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export default CropRecommendation;
