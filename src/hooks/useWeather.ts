import { useState, useEffect, useCallback, useRef } from "react";
import { fetchCurrentWeather } from "../api/weather";
import { getWeatherDescription } from "../utils/weatherIcons";
import type { Units, WeatherData, Status } from "../types";

interface UseWeatherResult {
  weather: WeatherData | null;
  status: Status;
  error: string | null;
  refetch: () => void;
}

export function useWeather(
  latitude: number | null,
  longitude: number | null,
  units: Units,
): UseWeatherResult {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const requestIdRef = useRef(0);

  const fetchWeather = useCallback(async () => {
    if (latitude === null || longitude === null) return;

    const requestId = ++requestIdRef.current;

    setStatus("loading");
    setError(null);

    try {
      const data = await fetchCurrentWeather(latitude, longitude, units);

      if (requestIdRef.current !== requestId) return;

      const weatherData: WeatherData = {
        tempC: units === "metric" ? data.temperature : (data.temperature - 32) * (5 / 9),
        code: data.weathercode,
        fetchedAt: Date.now(),
      };
      setWeather(weatherData);
      setStatus("success");
    } catch (err) {
      if (requestIdRef.current !== requestId) return;

      if (err instanceof Error) {
        setError(err.message);
        setStatus("error");
      }
    }
  }, [latitude, longitude, units]);

  useEffect(() => {
    if (latitude === null || longitude === null) {
      setWeather(null);
      setStatus("idle");
      setError(null);
      return;
    }

    let cancelled = false;

    const run = async () => {
      const requestId = ++requestIdRef.current;

      setStatus("loading");
      setError(null);

      try {
        const data = await fetchCurrentWeather(latitude, longitude, units);

        if (cancelled || requestIdRef.current !== requestId) return;

        const weatherData: WeatherData = {
          tempC: units === "metric" ? data.temperature : (data.temperature - 32) * (5 / 9),
          code: data.weathercode,
          fetchedAt: Date.now(),
        };
        setWeather(weatherData);
        setStatus("success");
      } catch (err) {
        if (cancelled || requestIdRef.current !== requestId) return;

        if (err instanceof Error) {
          setError(err.message);
          setStatus("error");
        }
      }
    };

    run();

    return () => {
      cancelled = true;
      requestIdRef.current++;
    };
  }, [latitude, longitude, units]);

  const refetch = useCallback(() => {
    fetchWeather().catch(() => {});
  }, [fetchWeather]);

  return { weather, status, error, refetch };
}

export { getWeatherDescription };
