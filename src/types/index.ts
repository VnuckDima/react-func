export type Units = "metric" | "imperial";

export type Status = "idle" | "loading" | "success" | "error";

export interface WeatherData {
  tempC: number;
  code: number;
  fetchedAt: number;
}

export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: WeatherData;
  status: Status;
  error?: string;
}

export interface SearchState {
  city: string;
  units: Units;
}

export interface GeocodingResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}
