
const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

// Search multiple locations worldwide
export async function getLocations(query) {
  const name = query.trim();

  if (!name) {
    throw new Error("Please enter a location.");
  }

  const url = `${GEO_URL}?name=${encodeURIComponent(name)}&count=100&language=en&format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Location service unavailable.");
  }

  const data = await response.json();
  const results = data?.results || [];

  if (results.length === 0) {
    throw new Error("No matching locations found.");
  }

  // Sort exact matches first, then by country and region
  return results.sort((a, b) => {
    const aExact = a.name.toLowerCase() === name.toLowerCase() ? 1 : 0;
    const bExact = b.name.toLowerCase() === name.toLowerCase() ? 1 : 0;

    return bExact - aExact;
  });
}

// Get weather for selected location
export async function getWeather(latitude, longitude, elevation) {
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
    precipitation_unit: "mm",
  });

  if (
    elevation !== undefined &&
    elevation !== null &&
    Number.isFinite(Number(elevation))
  ) {
    params.set("elevation", String(elevation));
  }

  const response = await fetch(
    `${WEATHER_URL}?${params.toString()}`
  );

  if (!response.ok) {
    throw new Error("Weather service unavailable.");
  }

  const weather = await response.json();

  if (!weather.current || !weather.daily) {
    throw new Error("Weather data unavailable.");
  }

  return weather;
}

// Fetch weather using selected location
export async function getWeatherByLocation(location) {
  const weather = await getWeather(
    location.latitude,
    location.longitude,
    location.elevation
  );

  return {
    location,
    weather,
  };
}
