import React, { useRef, useState } from "react";
import { getJson } from "../services/api";
import { useLanguage } from "../context/LanguageContext";
import PublicNavbar from "../components/PublicNavbar";
import { getWeatherDescription } from "../utils/weatherDescription";
import "../styles/ServicePages.css";

function Weather() {
  const { language } = useLanguage();
  const te = language === "te";
  const [locationName, setLocationName] = useState("");
  const [locationOptions, setLocationOptions] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [weatherLocation, setWeatherLocation] = useState(null);
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");
  const [searching, setSearching] = useState(false);
  const [loading, setLoading] = useState(false);
  const searchRequestId = useRef(0);
  const weatherRequestId = useRef(0);

  const searchLocations = async (event) => {
    event.preventDefault();
    const query = locationName.trim();
    if (query.length < 2) {
      setError(te ? "దయచేసి కనీసం రెండు అక్షరాల ప్రాంతం పేరును నమోదు చేయండి." : "Enter at least two characters for the location.");
      return;
    }

    setError("");
    setLocationOptions([]);
    setSelectedLocation(null);
    setWeatherLocation(null);
    setWeather(null);
    const requestId = ++searchRequestId.current;
    setSearching(true);
    try {
      const result = await getJson(
        `/api/weather/locations?name=${encodeURIComponent(query)}`
      );
      if (requestId !== searchRequestId.current) return;
      if (!Array.isArray(result.locations)) {
        throw new Error(te ? "ప్రాంతాల జాబితా అందుబాటులో లేదు." : "Location search returned an invalid response.");
      }
      if (result.locations.length === 0) {
        setError(te ? "ఆ పేరుతో ప్రాంతాలు కనుగొనబడలేదు." : "No matching places found. Try a nearby town or district.");
        return;
      }
      setLocationOptions(result.locations);
    } catch (searchError) {
      if (requestId === searchRequestId.current) setError(searchError.message);
    } finally {
      if (requestId === searchRequestId.current) setSearching(false);
    }
  };

  const loadWeatherForLocation = async (location) => {
    const requestId = ++weatherRequestId.current;
    setError("");
    setSelectedLocation(location);
    setWeatherLocation(null);
    setWeather(null);
    setLocationOptions([]);
    setLoading(true);
    try {
      const result = await getJson(
        `/api/weather?latitude=${encodeURIComponent(location.latitude)}&longitude=${encodeURIComponent(location.longitude)}`
      );
      if (requestId !== weatherRequestId.current) return;
      if (!result.currentWeather) {
        throw new Error(te ? "వాతావరణ సమాచారం అందుబాటులో లేదు." : "Weather conditions are unavailable for this place.");
      }
      setWeather(result);
      setWeatherLocation(location);
    } catch (loadError) {
      if (requestId === weatherRequestId.current) setError(loadError.message);
    } finally {
      if (requestId === weatherRequestId.current) setLoading(false);
    }
  };

  const formatLocation = (location) => [
    location.name,
    location.admin2,
    location.admin1,
    location.country
  ]
    .filter(Boolean)
    .filter((part, index, parts) => parts.indexOf(part) === index)
    .join(", ");

  const current = weather?.currentWeather;
  const forecast = weather?.forecast;
  const numberWithUnit = (value, unit) =>
    value === undefined || value === null ? "—" : `${value}${unit ? ` ${unit}` : ""}`;

  return (
    <div className="service-page service-page--weather">
      <PublicNavbar />
      <main className="service-page-content">
        <section className="service-page-hero">
          <span className="service-page-eyebrow">{te ? "పంటల ప్రణాళిక" : "PLAN FOR YOUR CROPS"}</span>
          <h1>{te ? "మీ ప్రాంత వాతావరణం" : "Weather for your location"}</h1>
          <p>
            {te
              ? "గ్రామం, పట్టణం లేదా జిల్లాను నమోదు చేసి ఆ ప్రాంత వాతావరణం చూడండి."
              : "Type a village, town, or district to see conditions for that specific place."}
          </p>
        </section>

        <form className="weather-form" onSubmit={searchLocations}>
          <label>
            {te ? "ప్రాంతం పేరు" : "Location"}
            <input
              type="search"
              minLength="2"
              maxLength="100"
              required
              value={locationName}
              placeholder={te ? "గ్రామం, పట్టణం లేదా జిల్లా" : "Village, town, or district"}
              onChange={(event) => {
                searchRequestId.current += 1;
                weatherRequestId.current += 1;
                setLocationName(event.target.value);
                setError("");
                setSearching(false);
                setLoading(false);
                setLocationOptions([]);
                setSelectedLocation(null);
                setWeatherLocation(null);
                setWeather(null);
              }}
            />
          </label>
          <button type="submit" className="service-primary-link" disabled={loading || searching}>
            {searching
              ? (te ? "వెతుకుతోంది..." : "Searching...")
              : (te ? "ప్రాంతాన్ని వెతకండి" : "Find location")}
          </button>
        </form>

        {locationOptions.length > 0 && (
          <section className="weather-location-results" aria-labelledby="weather-location-results-title">
            <h2 id="weather-location-results-title">
              {te ? "మీ ప్రాంతాన్ని ఎంచుకోండి" : "Choose the matching place"}
            </h2>
            <ul>
              {locationOptions.map((location) => (
                <li key={location.id}>
                  <button
                    type="button"
                    className="weather-location-option"
                    onClick={() => loadWeatherForLocation(location)}
                    disabled={loading}
                  >
                    <strong>{location.name}</strong>
                    <span>{formatLocation(location)}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        {loading && selectedLocation && (
          <p className="weather-location-loading" role="status">
            {te
              ? `${selectedLocation.name} వాతావరణం లోడ్ అవుతోంది...`
              : `Loading weather for ${selectedLocation.name}...`}
          </p>
        )}

        {error && <p className="service-alert" role="alert">{error}</p>}
        {current && (
          <>
            <h2 className="service-page-section-title">
              {te
                ? `${weatherLocation?.name || ""} ప్రస్తుత పరిస్థితులు`
                : `Current conditions in ${weatherLocation?.name || "selected place"}`}
            </h2>
            {weatherLocation && (
              <p className="weather-selected-location">{formatLocation(weatherLocation)}</p>
            )}
            <section className="weather-current-grid">
              <div className="weather-metric">
                <span>{te ? "వాతావరణ పరిస్థితి" : "Condition"}</span>
                <strong className="weather-condition">
                  {getWeatherDescription(current.weather_code, language)}
                </strong>
              </div>
              <div className="weather-metric">
                <span>{te ? "ఉష్ణోగ్రత" : "Temperature"}</span>
                <strong>{numberWithUnit(current.temperature_2m, weather.currentUnits.temperature_2m)}</strong>
              </div>
              <div className="weather-metric">
                <span>{te ? "తేమ" : "Humidity"}</span>
                <strong>{numberWithUnit(current.relative_humidity_2m, weather.currentUnits.relative_humidity_2m)}</strong>
              </div>
              <div className="weather-metric">
                <span>{te ? "గాలి వేగం" : "Wind speed"}</span>
                <strong>{numberWithUnit(current.wind_speed_10m, weather.currentUnits.wind_speed_10m)}</strong>
              </div>
            </section>
            {forecast && (
              <>
                <h2 className="service-page-section-title">
                  {te ? "ఏడు రోజుల సూచన" : "Seven-day forecast"}
                </h2>
                <section className="weather-current-grid">
                  {forecast.time.map((day, index) => (
                    <div className="weather-metric" key={day}>
                      <span>{new Date(`${day}T12:00:00`).toLocaleDateString(te ? "te-IN" : "en-IN", {
                        weekday: "short",
                        day: "numeric",
                        month: "short"
                      })}</span>
                      <strong>
                        {numberWithUnit(forecast.temperature_2m_max[index], weather.forecastUnits.temperature_2m_max)}
                      </strong>
                      <span>
                        {te ? "అవపాతం అవకాశం" : "Rain chance"}:{" "}
                        {numberWithUnit(forecast.precipitation_probability_max[index], weather.forecastUnits.precipitation_probability_max)}
                      </span>
                    </div>
                  ))}
                </section>
              </>
            )}
          </>
        )}
        <p className="service-note">
          {te
            ? "వాతావరణ సమాచారం Open-Meteo ద్వారా అందించబడుతుంది. వ్యవసాయ నిర్ణయాలకు ముందు స్థానిక సూచనలను కూడా పరిశీలించండి."
            : "Weather data is provided by Open-Meteo. Check local advisories before making farming decisions."}
        </p>
      </main>
    </div>
  );
}

export default Weather;
