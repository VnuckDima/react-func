import type { GeocodingResult, Units } from "../types";

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  const params = new URLSearchParams({
    name: query,
    count: "10",
    language: "en",
    format: "json",
  });

  const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?${params}`);
  if (!response.ok) {
    throw new Error(`Failed to search cities: ${response.status}`);
  }

  const data = await response.json();
  const results = (data.results || []).map((item: Record<string, unknown>) => ({
    name: item.name as string,
    latitude: item.latitude as number,
    longitude: item.longitude as number,
    country: (item.country as string) || (item.country_code as string) || "Unknown",
  }));

  return results;
}

export async function fetchCurrentWeather(
  latitude: number,
  longitude: number,
  units: Units,
): Promise<{ temperature: number; weathercode: number }> {
  const params = new URLSearchParams({
    latitude: latitude.toString(),
    longitude: longitude.toString(),
    current_weather: "true",
    temperature_unit: units === "metric" ? "celsius" : "fahrenheit",
    wind_speed_unit: units === "metric" ? "kmh" : "mph",
    precipitation_unit: units === "metric" ? "mm" : "inch",
    timezone: "auto",
  });

  const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch weather: ${response.status}`);
  }

  const data = await response.json();
  return {
    temperature: data.current_weather.temperature,
    weathercode: data.current_weather.weathercode,
  };
}
