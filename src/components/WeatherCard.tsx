import { useWeather, getWeatherDescription } from "../hooks/useWeather";
import { getWeatherIcon, getWeatherBackgroundClass } from "../utils/weatherIcons";
import { Button, Spinner } from "./Button";
import type { WeatherData, Units, Status } from "../types";

interface WeatherCardProps {
  cityName: string;
  latitude: number | null;
  longitude: number | null;
  units: Units;
  onRefetch?: () => void;
}

function WeatherContent({
  cityName,
  weather,
  status,
  error,
  units,
  onRefetch,
}: {
  cityName: string;
  weather: WeatherData | null;
  status: Status;
  error: string | null;
  units: Units;
  onRefetch: () => void;
}) {
  if (status === "idle") {
    return (
      <div className="weather-card idle">
        <p>Search for a city to see the weather</p>
      </div>
    );
  }

  const bgClass = weather ? getWeatherBackgroundClass(weather.code) : "";

  if (status === "loading") {
    return (
      <div className={`weather-card loading ${bgClass}`} role="status" aria-live="polite">
        <h2>{cityName}</h2>
        <div className="weather-main">
          <span className="temperature skeleton" aria-hidden="true"></span>
          <span className="weather-icon skeleton" aria-hidden="true"></span>
          <span className="description skeleton" aria-hidden="true"></span>
        </div>
        <p className="last-updated skeleton" aria-hidden="true"></p>
        <div className="weather-actions">
          <Button variant="ghost" onClick={onRefetch} disabled>
            <Spinner size={18} />
          </Button>
        </div>
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="weather-card error">
        <p className="error-message" role="alert">
          {error || "Failed to load weather"}
        </p>
        <Button variant="danger" onClick={onRefetch}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="weather-card error">
        <p className="error-message" role="alert">
          No weather data available
        </p>
        <Button variant="danger" onClick={onRefetch}>
          Try Again
        </Button>
      </div>
    );
  }

  const tempDisplay =
    units === "metric"
      ? `${Math.round(weather.tempC)}°C`
      : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`;

  const description = getWeatherDescription(weather.code);
  const fetchedAt = new Date(weather.fetchedAt).toLocaleTimeString();
  const icon = getWeatherIcon(weather.code);

  return (
    <div className={`weather-card success ${bgClass}`}>
      <h2>{cityName}</h2>
      <div className="weather-main">
        <span className="temperature">{tempDisplay}</span>
        <span className="weather-icon" aria-hidden="true">
          {icon}
        </span>
        <span className="description">{description}</span>
      </div>
      <p className="last-updated">Updated: {fetchedAt}</p>
      <div className="weather-actions">
        <Button variant="ghost" onClick={onRefetch} aria-label="Refresh weather">
          ⟳
        </Button>
      </div>
    </div>
  );
}

export function WeatherCard({ cityName, latitude, longitude, units, onRefetch }: WeatherCardProps) {
  const { weather, status, error, refetch } = useWeather(latitude, longitude, units);

  return (
    <WeatherContent
      cityName={cityName}
      weather={weather}
      status={status}
      error={error}
      units={units}
      onRefetch={onRefetch || refetch}
    />
  );
}
