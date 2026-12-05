import './App.css';
import { useState } from 'react';

const translations = {
  en: {
    title: 'AgriConnect',
    subtitle: 'Farmer support platform',
    crops: 'Crops',
    market: 'Market Prices',
    schemes: 'Government Schemes',
    weather: 'Weather',
    account: 'Farmer Account',
    switchLanguage: 'తెలుగు'
  },
  te: {
    title: 'అగ్రికనెక్ట్',
    subtitle: 'రైతు సహాయ వేదిక',
    crops: 'పంటలు',
    market: 'మార్కెట్ ధరలు',
    schemes: 'ప్రభుత్వ పథకాలు',
    weather: 'వాతావరణం',
    account: 'రైతు ఖాతా',
    switchLanguage: 'English'
  }
};

function App() {
  const [language, setLanguage] = useState(
    () => localStorage.getItem('agriconnect-language') || 'en'
  );
  const text = translations[language];

  const switchLanguage = () => {
    const nextLanguage = language === 'en' ? 'te' : 'en';
    setLanguage(nextLanguage);
    localStorage.setItem('agriconnect-language', nextLanguage);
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
      <main className="App-header">
        <h1>{text.title}</h1>
        <p>{text.subtitle}</p>
        <nav className="feature-grid" aria-label="AgriConnect features">
          <div>{text.crops}</div>
          <div>{text.market}</div>
          <div>{text.schemes}</div>
          <div>{text.weather}</div>
          <div>{text.account}</div>
        </nav>
      </main>
    </div>
  );
}

export default App;
