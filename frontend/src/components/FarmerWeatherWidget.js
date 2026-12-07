import React, { useState } from "react";
import { CloudSun, Droplets, MapPin, Wind } from "lucide-react";
import { Link } from "react-router-dom";
import { useLanguage } from "../context/LanguageContext";
import { getJson } from "../services/api";
import { getWeatherDescription } from "../utils/weatherDescription";

function FarmerWeatherWidget() {
  const { language } = useLanguage();
  const te = language === "te";
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadWeather = async (latitude, longitude) => {
    setLoading(true);
    setError("");
    try {
      const result = await getJson(
        `/api/weather?latitude=${encodeURIComponent(latitude)}&longitude=${encodeURIComponent(longitude)}`
      );
      if (!result.currentWeather) {
        throw new Error(te ? "వాతావరణ సమాచారం అందుబాటులో లేదు." : "Weather conditions are unavailable.");
      }
      setWeather(result);
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  };

  const requestLocalWeather = () => {
    setError("");
    if (!navigator.geolocation) {
      setError(te
        ? "ఈ బ్రౌజర్‌లో స్థాన సేవలు అందుబాటులో లేవు. పూర్తి వాతావరణ పేజీలో కోఆర్డినేట్లను నమోదు చేయండి."
        : "Location services are unavailable in this browser. Enter coordinates on the full weather page.");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => loadWeather(coords.latitude, coords.longitude),
      (locationError) => {
        const message = locationError.code === 1
          ? (te ? "స్థాన అనుమతి నిరాకరించబడింది. అనుమతించండి లేదా వాతావరణ పేజీలో కోఆర్డినేట్లను నమోదు చేయండి." : "Location permission was denied. Allow access or enter coordinates on the weather page.")
          : locationError.code === 3
            ? (te ? "స్థాన అభ్యర్థన సమయం ముగిసింది. మళ్లీ ప్రయత్నించండి." : "The location request timed out. Please try again.")
            : (te ? "మీ స్థానాన్ని గుర్తించలేకపోయాము. వాతావరణ పేజీలో కోఆర్డినేట్లను నమోదు చేయండి." : "Could not determine your location. Enter coordinates on the weather page.");
        setError(message);
        setLoading(false);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 600000 }
    );
  };

  const formatValue = (value, unit) =>
    value === undefined || value === null ? "—" : `${value}${unit ? ` ${unit}` : ""}`;

  return (
    <section className="farmer-weather-widget" aria-labelledby="farmer-weather-title">
      <div className="weather-widget-copy">
        <span className="weather-widget-eyebrow">
          <CloudSun size={18} />
          {te ? "పంట వాతావరణం" : "FARM WEATHER"}
        </span>
        <h3 id="farmer-weather-title">
          {te ? "మీ ప్రాంత వాతావరణం" : "Weather at your location"}
        </h3>
        <p>
          {te
            ? "మీ ప్రస్తుత ప్రాంతంలోని పరిస్థితులను చూడటానికి స్థాన అనుమతి ఇవ్వండి."
            : "Allow location access to see current conditions near your farm."}
        </p>
        {error && <p className="weather-widget-error" role="alert">{error}</p>}
        <div className="weather-widget-actions">
          <button type="button" onClick={requestLocalWeather} disabled={loading}>
            <MapPin size={16} />
            {loading
              ? (te ? "లోడ్ అవుతోంది..." : "Loading...")
              : (te ? "నా వాతావరణాన్ని చూడండి" : "Use my location")}
          </button>
          <Link to="/weather">
            {te ? "ప్రాంతాన్ని వెతకండి · 7 రోజుల సూచన" : "Search a place · 7-day forecast"}
          </Link>
        </div>
      </div>

      <div className="weather-widget-results" aria-live="polite">
        {weather ? (
          <>
            <div className="weather-widget-temperature">
              <CloudSun size={34} aria-hidden="true" />
              <strong>
                {formatValue(
                  weather.currentWeather.temperature_2m,
                  weather.currentUnits?.temperature_2m
                )}
              </strong>
            </div>
            <p className="weather-widget-condition">
              {getWeatherDescription(weather.currentWeather.weather_code, language)}
            </p>
            <div className="weather-widget-metrics">
              <span>
                <Droplets size={16} />
                {formatValue(
                  weather.currentWeather.relative_humidity_2m,
                  weather.currentUnits?.relative_humidity_2m
                )}
              </span>
              <span>
                <Wind size={16} />
                {formatValue(
                  weather.currentWeather.wind_speed_10m,
                  weather.currentUnits?.wind_speed_10m
                )}
              </span>
            </div>
          </>
        ) : (
          <div className="weather-widget-empty">
            <CloudSun size={38} />
            <span>{te ? "ఇప్పటికీ వాతావరణం లోడ్ కాలేదు" : "Weather not loaded yet"}</span>
          </div>
        )}
      </div>
    </section>
  );
}

export default FarmerWeatherWidget;
