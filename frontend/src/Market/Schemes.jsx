
import React, { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "./Schemes.css";

function Schemes() {
  const { language } = useLanguage();
  const [search, setSearch] = useState("");

  const isTelugu = language === "te";

  const schemes = [
    {
      name: "PM-KISAN",
      teName: "పీఎం కిసాన్",
      description:
        "Eligible farmer families receive financial assistance of ₹6,000 per year in three installments.",
      teDescription:
        "అర్హత కలిగిన రైతు కుటుంబాలకు సంవత్సరానికి ₹6,000 ఆర్థిక సహాయం మూడు విడతల్లో అందుతుంది.",
      benefit: "₹6,000 per year",
      teBenefit: "సంవత్సరానికి ₹6,000",
      link: "https://pmkisan.gov.in/"
    },
    {
      name: "PM Fasal Bima Yojana",
      teName: "పీఎం ఫసల్ బీమా యోజన",
      description:
        "Provides crop insurance protection against crop losses caused by natural calamities.",
      teDescription:
        "ప్రకృతి వైపరీత్యాల వల్ల పంట నష్టపోయినప్పుడు రైతులకు పంట బీమా రక్షణ అందిస్తుంది.",
      benefit: "Crop insurance",
      teBenefit: "పంటల బీమా",
      link: "https://pmfby.gov.in/"
    },
    {
      name: "Kisan Credit Card",
      teName: "కిసాన్ క్రెడిట్ కార్డ్",
      description:
        "Provides farmers access to affordable credit for agricultural activities.",
      teDescription:
        "వ్యవసాయ అవసరాల కోసం రైతులకు తక్కువ ఖర్చుతో రుణ సదుపాయం కల్పిస్తుంది.",
      benefit: "Agricultural loans",
      teBenefit: "వ్యవసాయ రుణాలు",
      link: "https://www.myscheme.gov.in/"
    },
    {
      name: "PM Krishi Sinchai Yojana",
      teName: "పీఎం కృషి సించాయ్ యోజన",
      description:
        "Supports better irrigation facilities and efficient water use in agriculture.",
      teDescription:
        "వ్యవసాయానికి మెరుగైన సాగునీటి సౌకర్యాలు మరియు నీటి సమర్థ వినియోగాన్ని ప్రోత్సహిస్తుంది.",
      benefit: "Irrigation support",
      teBenefit: "సాగునీటి సదుపాయం",
      link: "https://pmksy.gov.in/"
    },
    {
      name: "Soil Health Card Scheme",
      teName: "నేల ఆరోగ్య కార్డు పథకం",
      description:
        "Provides information about soil nutrients and recommendations for improving soil health.",
      teDescription:
        "నేలలోని పోషకాల వివరాలు మరియు నేల ఆరోగ్యాన్ని మెరుగుపరచడానికి సూచనలు అందిస్తుంది.",
      benefit: "Soil testing",
      teBenefit: "నేల పరీక్ష",
      link: "https://soilhealth.dac.gov.in/"
    },
    {
      name: "e-NAM",
      teName: "ఈ-నామ్",
      description:
        "An online platform that helps farmers connect with agricultural markets across India.",
      teDescription:
        "దేశవ్యాప్తంగా ఉన్న వ్యవసాయ మార్కెట్లతో రైతులు ఆన్‌లైన్ ద్వారా అనుసంధానం కావడానికి సహాయపడుతుంది.",
      benefit: "Online market access",
      teBenefit: "ఆన్‌లైన్ మార్కెట్ సదుపాయం",
      link: "https://enam.gov.in/"
    }
  ];

  const filteredSchemes = schemes.filter((scheme) =>
    `${scheme.name} ${scheme.teName}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <>
      <PublicNavbar />
      <div className="schemes-container">
      <div className="schemes-header">
        <h1>
          {isTelugu ? "ప్రభుత్వ పథకాలు" : "Government Schemes"}
        </h1>

        <p>
          {isTelugu
            ? "రైతులకు అందుబాటులో ఉన్న ప్రభుత్వ పథకాలు మరియు ప్రయోజనాలను తెలుసుకోండి."
            : "Explore government schemes and benefits available for farmers."}
        </p>

        <input
          type="text"
          placeholder={
            isTelugu
              ? "పథకం పేరు వెతకండి..."
              : "Search government schemes..."
          }
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="schemes-grid">
        {filteredSchemes.length > 0 ? (
          filteredSchemes.map((scheme) => (
            <div className="scheme-card" key={scheme.name}>
              <div className="scheme-icon">🌾</div>

              <h2>
                {isTelugu ? scheme.teName : scheme.name}
              </h2>

              <p>
                {isTelugu
                  ? scheme.teDescription
                  : scheme.description}
              </p>

              <h4>
                {isTelugu ? "ప్రయోజనం: " : "Benefit: "}
                {isTelugu ? scheme.teBenefit : scheme.benefit}
              </h4>

              <a
                href={scheme.link}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isTelugu ? "వివరాలు చూడండి →" : "View Details →"}
              </a>
            </div>
          ))
        ) : (
          <p className="no-schemes">
            {isTelugu
              ? "పథకాలు కనుగొనబడలేదు."
              : "No schemes found."}
          </p>
        )}
      </div>
      </div>
    </>
  );
}

export default Schemes;
