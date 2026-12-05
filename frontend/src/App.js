import './App.css';
import { useEffect, useState } from 'react';
import { getJson } from './services/api';

const translations = {
  en: {
    title: 'AgriConnect',
    subtitle: 'Farmer support platform',
    crops: 'Crops',
    market: 'Market Prices',
    schemes: 'Government Schemes',
    weather: 'Weather',
    account: 'Farmer Account',
    switchLanguage: 'తెలుగు',
    loading: 'Loading information…',
    retry: 'Try again',
    empty: 'No information available yet.',
    soil: 'Soil',
    season: 'Season',
    marketAt: 'at',
    priceUnit: 'per',
    connectionError: 'Could not load this information.',
    cropCount: 'crops',
    priceCount: 'market prices',
    schemeCount: 'schemes'
  },
  te: {
    title: 'అగ్రికనెక్ట్',
    subtitle: 'రైతు సహాయ వేదిక',
    crops: 'పంటలు',
    market: 'మార్కెట్ ధరలు',
    schemes: 'ప్రభుత్వ పథకాలు',
    weather: 'వాతావరణం',
    account: 'రైతు ఖాతా',
    switchLanguage: 'English',
    loading: 'సమాచారం లోడ్ అవుతోంది…',
    retry: 'మళ్లీ ప్రయత్నించండి',
    empty: 'ఇంకా సమాచారం అందుబాటులో లేదు.',
    soil: 'నేల',
    season: 'సీజన్',
    marketAt: 'వద్ద',
    priceUnit: 'ప్రతి',
    connectionError: 'ఈ సమాచారాన్ని లోడ్ చేయలేకపోయాము.',
    cropCount: 'పంటలు',
    priceCount: 'మార్కెట్ ధరలు',
    schemeCount: 'పథకాలు'
  }
};

const sections = [
  { key: 'crops', path: '/api/crops', dataKey: 'crops' },
  { key: 'market', path: '/api/market', dataKey: 'marketPrices' },
  { key: 'schemes', path: '/api/schemes', dataKey: 'schemes' }
];

const initialDashboard = {
  crops: { status: 'loading', items: [] },
  market: { status: 'loading', items: [] },
  schemes: { status: 'loading', items: [] }
};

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
    <div className="App">
      <button
        className="language-button"
        onClick={switchLanguage}
        type="button"
      >
        {text.switchLanguage}
      </button>
      <header className="App-header">
        <div className="hero">
          <p className="eyebrow">{text.subtitle}</p>
          <h1>{text.title}</h1>
          <nav className="feature-grid" aria-label="AgriConnect features">
            <a href="#crops">{text.crops}</a>
            <a href="#market">{text.market}</a>
            <a href="#schemes">{text.schemes}</a>
            <span>{text.weather}</span>
            <span>{text.account}</span>
          </nav>
        </div>
      </header>
      <main className="dashboard">
        {sections.map(({ key }) => {
          const section = dashboard[key];
          return (
            <section className="data-card" id={key} key={key}>
              <div className="section-heading">
                <h2>{text[key]}</h2>
                {section.status === 'loaded' && (
                  <span className="count">
                    {section.items.length} {countLabels[key]}
                  </span>
                )}
              </div>
              {section.status === 'loading' && (
                <p role="status">{text.loading}</p>
              )}
              {section.status === 'error' && (
                <div className="error-state" role="alert">
                  <p>{text.connectionError} {section.error.message}</p>
                  <button type="button" onClick={retry}>{text.retry}</button>
                </div>
              )}
              {section.status === 'loaded' && section.items.length === 0 && (
                <p className="empty-state">{text.empty}</p>
              )}
              {section.status === 'loaded' && section.items.length > 0 && (
                <ul className="item-list">
                  {section.items.slice(0, 5).map((item) => renderItem(key, item))}
                </ul>
              )}
            </section>
          );
        })}
      </main>
    </div>
  );
}

export default App;
