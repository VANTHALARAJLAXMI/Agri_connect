
import React, { useState } from "react";
import { translations } from "../language";

import {
  getLocations,
  getWeatherByLocation
} from "../api/weather Api.js";

import "../styles/weather.css";

function getCondition(code, t) {
  if (code === 0) return ["☀️", t.clear];
  if ([1, 2].includes(code)) return ["🌤️", t.partlyCloudy];
  if (code === 3) return ["☁️", t.cloudy];
  if ([45, 48].includes(code)) return ["🌫️", t.foggy];
  if ([51, 53, 55, 56, 57].includes(code))
    return ["🌦️", t.drizzle];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code))
    return ["🌧️", t.rainy];
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return ["❄️", t.snow];
  if ([95, 96, 99].includes(code))
    return ["⛈️", t.thunderstorm];

  return ["🌤️", t.weatherUpdate];
}

function Weather({ language, setLanguage }) {
  const [city, setCity] = useState("Vijayawada");
  const [locations, setLocations] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const t = translations[language];

  // Search locations
  const searchWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError(t.error);
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    setLocations([]);

    try {
      const results = await getLocations(city.trim());

      if (!results || results.length === 0) {
        setError(
          language === "te"
            ? "ఈ ప్రాంతం కనుగొనబడలేదు. మరోసారి ప్రయత్నించండి."
            : "Location not found. Please try another location."
        );
      } else {
        setLocations(results);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Select location and get weather
  const selectLocation = async (place) => {
    setLoading(true);
    setError("");
    setLocations([]);
    setData(null);

    try {
      const result = await getWeatherByLocation(place);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const current = data?.weather?.current;
  const daily = data?.weather?.daily;
  const location = data?.location;

  const condition = current
    ? getCondition(current.weather_code, t)
    : ["🌤️", t.weatherUpdate];

  // Farmer advice
  const getFarmerAdvice = () => {
    if (!current || !daily) return [];

    const advice = [];
    const rain = daily.precipitation_probability_max[0];

    if (rain >= 60) {
      advice.push(t.highRain);
    } else if (rain <= 20) {
      advice.push(t.lowRain);
    } else {
      advice.push(t.moderateRain);
    }

    if (current.temperature_2m >= 35) {
      advice.push(t.highTemperature);
    }

    if (current.wind_speed_10m >= 30) {
      advice.push(t.strongWind);
    }

    if (advice.length === 1) {
      advice.push(t.generalAdvice);
    }

    return advice;
  };

  return (
    <div className="weather-page">

      {/* Single Header */}
      <header className="weather-header">

        <div>
          <h1>🌱 AgriConnect</h1>
          <p>
            {language === "te"
              ? "రైతుల కోసం స్మార్ట్ వాతావరణ సహాయం"
              : "Smart Weather Assistance for Farmers"}
          </p>
        </div>

        <div className="language-buttons">
          <button
            type="button"
            onClick={() => setLanguage("en")}
            className={language === "en" ? "active" : ""}
          >
            English
          </button>

          <button
            type="button"
            onClick={() => setLanguage("te")}
            className={language === "te" ? "active" : ""}
          >
            తెలుగు
          </button>
        </div>

        <span className="live-label">
          ● {t.dashboard}
        </span>

      </header>

      {/* Search Section */}
      <section className="search-section">

        <h2>{t.location}</h2>

        <form onSubmit={searchWeather}>

          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder={t.placeholder}
          />

          <button type="submit" disabled={loading}>
            {loading
              ? t.loading
              : `🔍 ${t.search}`}
          </button>

        </form>

        <p className="search-hint">
          {t.searchHint}
        </p>

        {error && (
          <p className="error-message">
            {error}
          </p>
        )}

      </section>

      {/* Loading */}
      {loading && (
        <div className="loading-message">
          🌦️ {t.fetching}
        </div>
      )}

      {/* Location Results */}
      {locations.length > 0 && !loading && (

        <section className="location-results">

          <h2>📍 {t.selectLocation}</h2>

          <p>
            {t.matchingPlaces}: {locations.length}
          </p>

          {locations.map((place, index) => (

            <button
              type="button"
              className="location-result"
              key={`${place.latitude}-${place.longitude}-${index}`}
              onClick={() => selectLocation(place)}
              disabled={loading}
            >

              <strong>{place.name}</strong>

              <span>
                {[
                  place.admin2,
                  place.admin1,
                  place.country
                ].filter(Boolean).join(", ")}
              </span>

              <small>
                Latitude: {place.latitude} |
                Longitude: {place.longitude}
              </small>

              <small>
                Elevation: {place.elevation ?? "N/A"} m
              </small>

            </button>

          ))}

        </section>
      )}

      {/* Weather Dashboard */}
      {data && current && daily && location && !loading && (

        <>

          {/* Location */}
          <section className="location-info">

            <h2>
              📍 {location.name},{" "}
              {location.admin1 || location.country}
            </h2>

            <p>{t.weatherInfo}</p>

          </section>

          {/* Current Weather */}
          <section className="current-card">

            <div className="temperature-area">

              <div>

                <p>{t.current}</p>

                <h1>
                  {Math.round(current.temperature_2m)}°C
                </h1>

                <h3>
                  {condition[0]} {condition[1]}
                </h3>

                <p>
                  {t.feelsLike}:{" "}
                  {Math.round(current.apparent_temperature)}°C
                </p>

              </div>

              <div className="main-icon">
                {condition[0]}
              </div>

            </div>

            {/* Weather Details */}
            <div className="weather-details">

              <div className="detail-card">
                <span>💧</span>
                <p>{t.humidity}</p>
                <h2>
                  {current.relative_humidity_2m}%
                </h2>
              </div>

              <div className="detail-card">
                <span>🌧️</span>
                <p>{t.rainfall}</p>
                <h2>
                  {current.precipitation} mm
                </h2>
              </div>

              <div className="detail-card">
                <span>💨</span>
                <p>{t.wind}</p>
                <h2>
                  {current.wind_speed_10m} km/h
                </h2>
              </div>

              <div className="detail-card">
                <span>🌧️</span>
                <p>{t.probability}</p>
                <h2>
                  {daily.precipitation_probability_max[0]}%
                </h2>
              </div>

            </div>

          </section>

          {/* 7 Day Forecast */}
          <section className="forecast-section">

            <h2>📅 {t.forecast}</h2>

            <div className="forecast-container">

              {daily.time.map((date, index) => {

                const [icon, weatherText] = getCondition(
                  daily.weather_code[index],
                  t
                );

                return (

                  <div className="forecast-card" key={date}>

                    <h3>
                      {index === 0
                        ? t.today
                        : new Date(
                            date + "T12:00:00"
                          ).toLocaleDateString(
                            language === "te" ? "te-IN" : "en-IN",
                            { weekday: "short" }
                          )}
                    </h3>

                    <span className="forecast-icon">
                      {icon}
                    </span>

                    <p>{weatherText}</p>

                    <h3>
                      {Math.round(daily.temperature_2m_max[index])}° /
                      {Math.round(daily.temperature_2m_min[index])}°
                    </h3>

                    <p>
                      🌧️ {daily.precipitation_probability_max[index]}%
                    </p>

                    <p>
                      {daily.precipitation_sum[index]} mm
                      {language === "te" ? " వర్షం" : " rain"}
                    </p>

                  </div>

                );

              })}

            </div>

          </section>

          {/* Sunrise and Sunset */}
          <section className="sun-section">

            <div className="sun-card">

              <span>🌅 {t.sunrise}</span>

              <h3>
                {new Date(daily.sunrise[0]).toLocaleTimeString(
                  language === "te" ? "te-IN" : "en-IN",
                  {
                    hour: "2-digit",
                    minute: "2-digit"
                  }
                )}
              </h3>

            </div>

            <div className="sun-card">

              <span>🌇 {t.sunset}</span>

              <h3>
                {new Date(daily.sunset[0]).toLocaleTimeString(
                  language === "te" ? "te-IN" : "en-IN",
                  {
                    hour: "2-digit",
                    minute: "2-digit"
                  }
                )}
              </h3>

            </div>

          </section>

          {/* Farmer Advice */}
          <section className="advice-section">

            <h2>🌾 {t.advice}</h2>

            {getFarmerAdvice().map((advice, index) => (

              <div className="advice-item" key={index}>
                <span>✅</span>
                <p>{advice}</p>
              </div>

            ))}

            <small>{t.disclaimer}</small>

          </section>

          {/* Footer */}
          <p className="weather-footer">
            {t.footer}
          </p>

        </>

      )}

      {/* Welcome Section */}
      {!data && !loading && !error && locations.length === 0 && (

        <section className="welcome-section">

          <span>🌤️</span>

          <h2>{t.welcomeWeather}</h2>

          <p>{t.welcomeMessage}</p>

        </section>

      )}

    </div>
  );
}

export default Weather;
