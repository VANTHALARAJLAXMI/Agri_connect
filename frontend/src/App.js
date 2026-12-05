
import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import { LanguageProvider } from "./context/LanguageContext";

import Home from "./pages/Home";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Orders from "./pages/Orders";
import Earnings from "./pages/Earnings";
import Profile from "./pages/Profile";
import Notifications from "./pages/Notifications";

function App() {
  const [language, setLanguage] = useState(
    () => localStorage.getItem('agriconnect-language') || 'en'
  );
  const [dashboard, setDashboard] = useState(initialDashboard);
  const [reloadKey, setReloadKey] = useState(0);
  const text = translations[language];

  const switchLanguage = () => {
    const nextLanguage = language === 'en' ? 'te' : 'en';
    setLanguage(nextLanguage);
    localStorage.setItem('agriconnect-language', nextLanguage);
  };

  useEffect(() => {
    let active = true;
    setDashboard(initialDashboard);

    sections.forEach(({ key, path, dataKey }) => {
      getJson(path)
        .then((data) => {
          if (!Array.isArray(data[dataKey])) {
            throw new Error(`Unexpected response from ${path}.`);
          }
          if (active) {
            setDashboard((current) => ({
              ...current,
              [key]: { status: 'loaded', items: data[dataKey] }
            }));
          }
        })
        .catch((error) => {
          if (active) {
            setDashboard((current) => ({
              ...current,
              [key]: { status: 'error', items: [], error }
            }));
          }
        });
    });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const retry = () => setReloadKey((key) => key + 1);
  const countLabels = {
    crops: text.cropCount,
    market: text.priceCount,
    schemes: text.schemeCount
  };

  const renderItem = (section, item) => {
    if (section === 'crops') {
      return (
        <li key={item._id || item.cropName}>
          <strong>{item.cropName}</strong>
          {(item.soilType || item.season) && (
            <span>
              {[item.soilType && `${text.soil}: ${item.soilType}`,
                item.season && `${text.season}: ${item.season}`]
                .filter(Boolean)
                .join(' · ')}
            </span>
          )}
        </li>
      );
    }

    if (section === 'market') {
      return (
        <li key={item._id || `${item.cropName}-${item.marketName}-${item.date}`}>
          <strong>{item.cropName}</strong>
          <span>
            {item.marketName} {text.marketAt} {item.price} {text.priceUnit}{' '}
            {item.unit || 'quintal'}
          </span>
        </li>
      );
    }

    return (
      <li key={item._id || item.schemeName}>
        <strong>{item.schemeName}</strong>
        {item.description && <span>{item.description}</span>}
      </li>
    );
  };

  return (
    <LanguageProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/products" element={<Products />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/earnings" element={<Earnings />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
