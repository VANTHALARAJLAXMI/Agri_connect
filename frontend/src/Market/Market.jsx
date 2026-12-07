
import React, { useState } from "react";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import "./Market.css";

const cropData = [
  // FOOD GRAINS
  { nameEn: "Paddy (Common)", nameTe: "వరి", price: 2482, category: "grains", icon: "🌾" },
  { nameEn: "Paddy (Grade A)", nameTe: "సన్న వరి", price: 2557, category: "grains", icon: "🌾" },
  { nameEn: "Maize", nameTe: "మొక్కజొన్న", price: 2474, category: "grains", icon: "🌽" },
  { nameEn: "Jowar", nameTe: "జొన్నలు", price: 3560, category: "grains", icon: "🌾" },
  { nameEn: "Bajra", nameTe: "సజ్జలు", price: 3156, category: "grains", icon: "🌾" },
  { nameEn: "Ragi", nameTe: "రాగులు", price: 5615, category: "grains", icon: "🌾" },
  { nameEn: "Rice", nameTe: "బియ్యం", price: 6650, category: "grains", icon: "🍚" },
  { nameEn: "Korra (Foxtail Millet)", nameTe: "కొర్రలు", price: null, category: "grains", icon: "🌾" },

  // PULSES
  { nameEn: "Bengal Gram", nameTe: "శనగలు", price: 6551, category: "pulses", icon: "🫘" },
  { nameEn: "Black Gram", nameTe: "మినుములు", price: 8701, category: "pulses", icon: "🫘" },
  { nameEn: "Green Gram", nameTe: "పెసలు", price: 8250, category: "pulses", icon: "🫘" },
  { nameEn: "Red Gram", nameTe: "కందులు", price: 8062, category: "pulses", icon: "🫘" },
  { nameEn: "Horse Gram", nameTe: "ఉలవలు", price: null, category: "pulses", icon: "🫘" },
  { nameEn: "Cowpea", nameTe: "అలసందలు", price: null, category: "pulses", icon: "🫘" },

  // COMMERCIAL CROPS
  { nameEn: "Cotton", nameTe: "పత్తి", price: 8489, category: "commercial", icon: "☁️" },
  { nameEn: "Groundnut", nameTe: "వేరుశనగ", price: 7819, category: "commercial", icon: "🥜" },
  { nameEn: "Dry Chilli", nameTe: "ఎండు మిర్చి", price: 23087, category: "commercial", icon: "🌶️" },
  { nameEn: "Turmeric", nameTe: "పసుపు", price: 16680, category: "commercial", icon: "🟡" },
  { nameEn: "Cashew Nuts", nameTe: "జీడిపప్పు", price: 11900, category: "commercial", icon: "🥜" },
  { nameEn: "Sunflower Seed", nameTe: "పొద్దుతిరుగుడు విత్తనాలు", price: 6200, category: "commercial", icon: "🌻" },
  { nameEn: "Sesame", nameTe: "నువ్వులు", price: 10300, category: "commercial", icon: "🌱" },
  { nameEn: "Castor Seed", nameTe: "ఆముదాలు", price: 7509, category: "commercial", icon: "🌱" },
  { nameEn: "Jaggery", nameTe: "బెల్లం", price: 3738, category: "commercial", icon: "🟤" },
  { nameEn: "Coconut", nameTe: "కొబ్బరికాయ", price: 15750, category: "commercial", icon: "🥥" },
  { nameEn: "Sugarcane", nameTe: "చెరకు", price: null, category: "commercial", icon: "🎋" },
  { nameEn: "Tobacco", nameTe: "పొగాకు", price: null, category: "commercial", icon: "🍃" },
  { nameEn: "Mesta", nameTe: "మెస్టా", price: null, category: "commercial", icon: "🌱" },
  { nameEn: "Soybean", nameTe: "సోయాబీన్", price: null, category: "commercial", icon: "🌱" },
  { nameEn: "Safflower", nameTe: "కుసుమలు", price: null, category: "commercial", icon: "🌻" },
  { nameEn: "Oil Palm", nameTe: "ఆయిల్ పామ్", price: null, category: "commercial", icon: "🌴" },
  { nameEn: "Ginger", nameTe: "అల్లం", price: null, category: "commercial", icon: "🫚" },
  { nameEn: "Coriander", nameTe: "ధనియాలు", price: null, category: "commercial", icon: "🌿" },

  // VEGETABLES
  { nameEn: "Tomato", nameTe: "టమాటా", price: 1569, category: "vegetables", icon: "🍅" },
  { nameEn: "Onion", nameTe: "ఉల్లిపాయ", price: 2765, category: "vegetables", icon: "🧅" },
  { nameEn: "Potato", nameTe: "బంగాళాదుంప", price: 1800, category: "vegetables", icon: "🥔" },
  { nameEn: "Cabbage", nameTe: "క్యాబేజీ", price: 1200, category: "vegetables", icon: "🥬" },
  { nameEn: "Cauliflower", nameTe: "కాలీఫ్లవర్", price: 1100, category: "vegetables", icon: "🥦" },
  { nameEn: "Green Chilli", nameTe: "పచ్చిమిర్చి", price: 3300, category: "vegetables", icon: "🌶️" },
  { nameEn: "Cluster Beans", nameTe: "గోరుచిక్కుడు", price: 2300, category: "vegetables", icon: "🫛" },
  { nameEn: "Brinjal", nameTe: "వంకాయ", price: 2600, category: "vegetables", icon: "🍆" },
  { nameEn: "Ridge Gourd", nameTe: "బీరకాయ", price: 2300, category: "vegetables", icon: "🥒" },
  { nameEn: "Bhendi", nameTe: "బెండకాయ", price: null, category: "vegetables", icon: "🥬" },
  { nameEn: "Cucumber", nameTe: "దోసకాయ", price: null, category: "vegetables", icon: "🥒" },

  // FRUITS
  { nameEn: "Banana", nameTe: "అరటిపండు", price: 2627, category: "fruits", icon: "🍌" },
  { nameEn: "Mango", nameTe: "మామిడి", price: 1125, category: "fruits", icon: "🥭" },
  { nameEn: "Papaya", nameTe: "బొప్పాయి", price: 1450, category: "fruits", icon: "🍈" },
  { nameEn: "Lemon", nameTe: "నిమ్మకాయ", price: 3650, category: "fruits", icon: "🍋" },
  { nameEn: "Sweet Lime", nameTe: "బత్తాయి", price: 1600, category: "fruits", icon: "🍊" },
  { nameEn: "Tamarind", nameTe: "చింతపండు", price: 10775, category: "fruits", icon: "🫘" },
  { nameEn: "Guava", nameTe: "జామపండు", price: null, category: "fruits", icon: "🍐" },
  { nameEn: "Sapota", nameTe: "సపోటా", price: null, category: "fruits", icon: "🍈" },
  { nameEn: "Pineapple", nameTe: "అనాసపండు", price: null, category: "fruits", icon: "🍍" }
];

function Market() {
  const { language } = useLanguage();
  const [search, setSearch] = useState("");
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [category, setCategory] = useState("all");

  const isTelugu = language === "te";

  const categories = [
    { id: "all", en: "All Crops", te: "అన్ని పంటలు" },
    { id: "grains", en: "Food Grains", te: "ఆహార ధాన్యాలు" },
    { id: "pulses", en: "Pulses", te: "పప్పు ధాన్యాలు" },
    { id: "commercial", en: "Commercial Crops", te: "వాణిజ్య పంటలు" },
    { id: "vegetables", en: "Vegetables", te: "కూరగాయలు" },
    { id: "fruits", en: "Fruits", te: "పండ్లు" }
  ];

  const t = {
    tag: isTelugu ? "🌱 అగ్రి కనెక్ట్" : "🌱 AGRICONNECT",
    title: isTelugu ? "పంటల మార్కెట్ ధరలు" : "Crop Market Prices",
    subtitle: isTelugu
      ? "పంటల ధరలను తెలుసుకొని మంచి వ్యవసాయ నిర్ణయాలు తీసుకోండి."
      : "Check crop prices and make better farming decisions.",
    heading: isTelugu ? "పంటల మార్కెట్ ధరలు" : "Crop Market Prices",
    description: isTelugu
      ? "ఆంధ్రప్రదేశ్ పంటల ధరల వివరాలు."
      : "Explore crop-wise market price information in Andhra Pradesh.",
    search: isTelugu ? "పంట పేరు వెతకండి..." : "Search crops...",
    quintal: isTelugu ? "క్వింటాల్‌కు" : "per Quintal",
    details: isTelugu ? "పూర్తి వివరాలు చూడండి →" : "View Details →",
    noCrops: isTelugu
      ? "పంటలు కనుగొనబడలేదు. మరో పేరు ప్రయత్నించండి."
      : "No crops found. Try another name.",
    cropDetails: isTelugu ? "పంట వివరాలు" : "Crop Details",
    cropName: isTelugu ? "పంట పేరు" : "Crop Name",
    price: isTelugu ? "మార్కెట్ ధర" : "Market Price",
    marketPlace: isTelugu ? "మార్కెట్ ప్రాంతం" : "Market Region",
    unavailable: isTelugu ? "ధర అందుబాటులో లేదు" : "Price unavailable",
    close: isTelugu ? "మూసివేయండి" : "Close",
    note: isTelugu
      ? "గమనిక: చూపించిన ధరలు నమూనా సమాచారం మాత్రమే. ధర లేని పంటలకు మార్కెట్ ధర అందుబాటులో లేదు."
      : "Note: Displayed prices are sample information. Market prices are unavailable for crops without a listed price."
  };

  const filteredCrops = cropData.filter((crop) => {
    const searchText = search.trim().toLowerCase();

    const matchesSearch =
      crop.nameEn.toLowerCase().includes(searchText) ||
      crop.nameTe.includes(search.trim());

    const matchesCategory =
      category === "all" || crop.category === category;

    return matchesSearch && matchesCategory;
  });

  const formatPrice = (price) => {
    if (price === null || price === undefined || price === 0) {
      return t.unavailable;
    }

    return `₹${Number(price).toLocaleString("en-IN")}`;
  };

  return (
    <>
      <PublicNavbar />
      <div className="market-page">

      <div className="market-hero">
        <div>
          <span className="market-tag">{t.tag}</span>
          <h1>{t.title}</h1>
          <p>{t.subtitle}</p>
        </div>
        <div className="market-hero-icon">🌾</div>
      </div>

      <div className="market-heading">
        <h2>{t.heading}</h2>
        <p>{t.description}</p>
      </div>

      <div className="market-search">
        <span>🔍</span>
        <input
          type="text"
          placeholder={t.search}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="crop-categories">
        {categories.map((item) => (
          <button
            key={item.id}
            className={category === item.id ? "category-active" : ""}
            onClick={() => setCategory(item.id)}
          >
            {isTelugu ? item.te : item.en}
          </button>
        ))}
      </div>

      <div className="crop-count">
        {isTelugu
          ? `మొత్తం ${filteredCrops.length} పంటలు`
          : `Showing ${filteredCrops.length} crops`}
      </div>

      <div className="market-grid">
        {filteredCrops.map((crop) => (
          <div className="crop-card" key={crop.nameEn}>

            <div className="crop-icon">{crop.icon}</div>

            <h3>
              {isTelugu ? crop.nameTe : crop.nameEn}
            </h3>

            <p className="crop-telugu">
              {isTelugu ? crop.nameEn : crop.nameTe}
            </p>

            <div className="crop-price">
              {formatPrice(crop.price)}
              {crop.price > 0 && <small> / {t.quintal}</small>}
            </div>

            <div className="crop-info">
              <p>
                📍 {isTelugu
                  ? "ఆంధ్రప్రదేశ్ మార్కెట్లు"
                  : "Andhra Pradesh Markets"}
              </p>
            </div>

            <button
              className="market-btn"
              onClick={() => setSelectedCrop(crop)}
            >
              {t.details}
            </button>

          </div>
        ))}
      </div>

      {filteredCrops.length === 0 && (
        <div className="no-crops">{t.noCrops}</div>
      )}

      {selectedCrop && (
        <div
          className="market-modal"
          onClick={() => setSelectedCrop(null)}
        >
          <div
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelectedCrop(null)}
            >
              ✕
            </button>

            <div className="crop-icon">
              {selectedCrop.icon}
            </div>

            <h2>
              {isTelugu
                ? `${selectedCrop.nameTe} ${t.cropDetails}`
                : `${selectedCrop.nameEn} ${t.cropDetails}`}
            </h2>

            <p>
              {t.cropName}:{" "}
              {isTelugu
                ? selectedCrop.nameTe
                : selectedCrop.nameEn}
            </p>

            <h2 className="modal-price">
              {formatPrice(selectedCrop.price)}
            </h2>

            <p>{t.price}: {t.quintal}</p>

            <p>
              {t.marketPlace}:{" "}
              {isTelugu ? "ఆంధ్రప్రదేశ్" : "Andhra Pradesh"}
            </p>

            <button
              className="market-btn"
              onClick={() => setSelectedCrop(null)}
            >
              {t.close}
            </button>
          </div>
        </div>
      )}

      <p className="market-disclaimer">{t.note}</p>

      </div>
    </>
  );
}

export default Market;
