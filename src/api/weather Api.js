
const GEO_URL =
  "https://geocoding-api.open-meteo.com/v1/search";

const WEATHER_URL =
  "https://api.open-meteo.com/v1/forecast";

// Find location using city name
export async function getLocation(city) {

  const url =
    `${GEO_URL}?name=${encodeURIComponent(city)}&count=10&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Location service unavailable");
  }

  const data = await response.json();

  if (!data.results || data.results.length === 0) {
    throw new Error("Location not found");
  }

  // Prefer an Indian result if available
  const location =
    data.results.find(place => place.country_code === "IN")
    || data.results[0];

  return location;
}

// Get weather using coordinates
export async function getWeather(latitude, longitude) {

  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),

    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m",

    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum,sunrise,sunset",

    forecast_days: "7",
    timezone: "auto",
    temperature_unit: "celsius",
    wind_speed_unit: "kmh",
    precipitation_unit: "mm"
  });

  const response = await fetch(
    `${WEATHER_URL}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Weather service unavailable");
  }

  return await response.json();
}

// Complete weather function
export async function getWeatherByCity(city) {

  const location = await getLocation(city);

  const weather = await getWeather(
    location.latitude,
    location.longitude
  );

  return {
    location,
    weather
  };
}
