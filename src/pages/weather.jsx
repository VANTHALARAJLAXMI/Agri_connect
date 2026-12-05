
import React, { useState } from "react";

import {
  getLocations,
  getWeatherByLocation
} from "../api/weatherApi.js";

import "../styles/weather.css";

function getCondition(code) {
  if (code === 0) return ["☀️", "Clear Sky"];
  if ([1, 2].includes(code)) return ["🌤️", "Partly Cloudy"];
  if (code === 3) return ["☁️", "Cloudy"];
  if ([45, 48].includes(code)) return ["🌫️", "Foggy"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["🌦️", "Drizzle"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["🌧️", "Rainy"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["❄️", "Snow"];
  if ([95, 96, 99].includes(code)) return ["⛈️", "Thunderstorm"];
  return ["🌤️", "Weather Update"];
}

function Weather() {
  const [city, setCity] = useState("Vijayawada");
  const [locations, setLocations] = useState([]);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Search all matching locations
  const searchWeather = async (e) => {
    e.preventDefault();

    if (!city.trim()) {
      setError("Please enter your village or city name.");
      return;
    }

    setLoading(true);
    setError("");
    setData(null);
    setLocations([]);

    try {
      const results = await getLocations(city.trim());
      setLocations(results);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Select location and fetch weather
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
    ? getCondition(current.weather_code)
    : ["🌤️", "Weather"];

  // Farmer advice
  const getFarmerAdvice = () => {
    if (!current || !daily) return [];

    const advice = [];
    const rain = daily.precipitation_probability_max[0];

    if (rain >= 60) {
      advice.push(
        "High chance of rain. Avoid unnecessary irrigation and protect harvested crops."
      );
    } else if (rain <= 20) {
      advice.push(
        "Low chance of rain. Check soil moisture and plan irrigation if required."
      );
    } else {
      advice.push(
        "Moderate rain possibility. Monitor soil moisture before irrigation."
      );
    }

    if (current.temperature_2m >= 35) {
      advice.push(
        "High temperature. Monitor crops for heat stress and maintain suitable soil moisture."
      );
    }

    if (current.wind_speed_10m >= 30) {
      advice.push(
        "Strong winds possible. Secure crop supports and protect vulnerable plants."
      );
    }

    if (advice.length === 1) {
      advice.push(
        "Continue regular crop monitoring and check local weather conditions."
      );
    }

    return advice;
  };

  return (
    <div className="weather-page">

      <header className="weather-header">
        <div>
          <h1>🌱 AgriConnect</h1>
          <p>Smart Weather Assistance for Farmers</p>
        </div>

        <span className="live-label">
          ● Weather Dashboard
        </span>
      </header>

      <section className="search-section">
        <h2>Check Your Location Weather</h2>

        <form onSubmit={searchWeather}>
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter village or city name..."
          />

          <button type="submit" disabled={loading}>
            {loading ? "Loading..." : "🔍 Search Weather"}
          </button>
        </form>

        <p className="search-hint">
          Search your village, town or city to get weather updates.
        </p>

        {error && (
          <p className="error-message">{error}</p>
        )}
      </section>

      {loading && (
        <div className="loading-message">
          🌦️ Fetching weather information...
        </div>
      )}

      {/* Matching locations */}
      {locations.length > 0 && !loading && (
        <section className="location-results">
          <h2>📍 Select Your Location</h2>

          <p>Matching places: {locations.length}</p>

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
          <section className="location-info">
            <h2>
              📍 {location.name}, {location.admin1 || location.country}
            </h2>

            <p>Weather information for your farming location</p>
          </section>

          <section className="current-card">
            <div className="temperature-area">
              <div>
                <p>Current Temperature</p>

                <h1>
                  {Math.round(current.temperature_2m)}°C
                </h1>

                <h3>{condition[0]} {condition[1]}</h3>

                <p>
                  Feels Like: {Math.round(current.apparent_temperature)}°C
                </p>
              </div>

              <div className="main-icon">
                {condition[0]}
              </div>
            </div>

            <div className="weather-details">
              <div className="detail-card">
                <span>💧</span>
                <p>Humidity</p>
                <h2>{current.relative_humidity_2m}%</h2>
              </div>

              <div className="detail-card">
                <span>🌧️</span>
                <p>Rainfall</p>
                <h2>{current.precipitation} mm</h2>
              </div>

              <div className="detail-card">
                <span>💨</span>
                <p>Wind Speed</p>
                <h2>{current.wind_speed_10m} km/h</h2>
              </div>

              <div className="detail-card">
                <span>🌧️</span>
                <p>Rain Probability</p>
                <h2>{daily.precipitation_probability_max[0]}%</h2>
              </div>
            </div>
          </section>

          <section className="forecast-section">
            <h2>📅 7-Day Weather Forecast</h2>

            <div className="forecast-container">
              {daily.time.map((date, index) => {
                const [icon, text] = getCondition(
                  daily.weather_code[index]
                );

                return (
                  <div className="forecast-card" key={date}>
                    <h3>
                      {index === 0
                        ? "Today"
                        : new Date(date + "T12:00:00").toLocaleDateString(
                            "en-IN",
                            { weekday: "short" }
                          )}
                    </h3>

                    <span className="forecast-icon">{icon}</span>

                    <p>{text}</p>

                    <h3>
                      {Math.round(daily.temperature_2m_max[index])}° /
                      {Math.round(daily.temperature_2m_min[index])}°
                    </h3>

                    <p>
                      🌧️ {daily.precipitation_probability_max[index]}%
                    </p>

                    <p>
                      {daily.precipitation_sum[index]} mm rain
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="sun-section">
            <div className="sun-card">
              <span>🌅 Sunrise</span>

              <h3>
                {new Date(daily.sunrise[0]).toLocaleTimeString(
                  "en-IN",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </h3>
            </div>

            <div className="sun-card">
              <span>🌇 Sunset</span>

              <h3>
                {new Date(daily.sunset[0]).toLocaleTimeString(
                  "en-IN",
                  { hour: "2-digit", minute: "2-digit" }
                )}
              </h3>
            </div>
          </section>

          <section className="advice-section">
            <h2>🌾 Smart Farming Weather Advice</h2>

            {getFarmerAdvice().map((advice, index) => (
              <div className="advice-item" key={index}>
                <span>✅</span>
                <p>{advice}</p>
              </div>
            ))}

            <small>
              These are general weather-based suggestions,
              not expert crop-specific recommendations.
            </small>
          </section>

          <p className="weather-footer">
            Weather data powered by Open-Meteo API.
          </p>
        </>
      )}

      {!data && !loading && !error && locations.length === 0 && (
        <section className="welcome-section">
          <span>🌤️</span>
          <h2>Welcome to AgriConnect Weather</h2>
          <p>
            Enter your location to explore current weather
            and a 7-day forecast.
          </p>
        </section>
      )}

    </div>
  );
}

export default Weather;
