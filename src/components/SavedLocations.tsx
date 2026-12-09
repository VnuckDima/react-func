import { useReducer, useEffect } from "react";
import { useWeather, getWeatherDescription } from "../hooks/useWeather";
import { getWeatherIcon, getWeatherBackgroundClass } from "../utils/weatherIcons";
import { Button } from "./Button";
import type { SavedLocation, Status } from "../types";

type SavedLocationsState = SavedLocation[];

type SavedLocationsAction =
  | { type: "ADD"; payload: SavedLocation }
  | { type: "REMOVE"; payload: string }
  | {
      type: "UPDATE_STATUS";
      payload: { id: string; status: Status; error?: string; weather?: SavedLocation["weather"] };
    }
  | { type: "SET_ALL"; payload: SavedLocation[] };

function savedLocationsReducer(
  state: SavedLocationsState,
  action: SavedLocationsAction,
): SavedLocationsState {
  switch (action.type) {
    case "ADD":
      return [...state, action.payload];
    case "REMOVE":
      return state.filter((loc) => loc.id !== action.payload);
    case "UPDATE_STATUS":
      return state.map((loc) =>
        loc.id === action.payload.id
          ? {
              ...loc,
              status: action.payload.status,
              error: action.payload.error,
              weather: action.payload.weather,
            }
          : loc,
      );
    case "SET_ALL":
      return action.payload;
    default:
      return state;
  }
}

interface SavedLocationsProps {
  locations: SavedLocation[];
  onRemove: (id: string) => void;
}

function SavedLocationItem({
  location,
  onRemove,
}: {
  location: SavedLocation;
  onRemove: (id: string) => void;
}) {
  const { weather, status, error, refetch } = useWeather(
    location.latitude,
    location.longitude,
    location.units,
  );

  const icon = weather ? getWeatherIcon(weather.code) : "";
  const bgClass = weather ? getWeatherBackgroundClass(weather.code) : "";

  return (
    <li
      className={`location-item ${status} ${status === "success" && bgClass ? `success ${bgClass}` : ""}`}
    >
      <div className="location-info">
        <h3>{location.name}</h3>
        <span className="units-badge">{location.units === "metric" ? "°C" : "°F"}</span>
      </div>

      <div className="location-weather">
        {status === "idle" && (
          <Button variant="primary" onClick={refetch}>
            Fetch Weather
          </Button>
        )}

        {status === "loading" && (
          <div className="loading-inline">
            <span className="loading-spinner-small" aria-hidden="true" />
            Loading...
          </div>
        )}

        {status === "success" && weather && (
          <div className="weather-display">
            <span className="temp">
              {location.units === "metric"
                ? `${Math.round(weather.tempC)}°C`
                : `${Math.round((weather.tempC * 9) / 5 + 32)}°F`}
            </span>
            <span className="weather-icon-small" aria-hidden="true">
              {icon}
            </span>
            <span className="desc">{getWeatherDescription(weather.code)}</span>
            <Button variant="ghost" size="sm" onClick={refetch} aria-label="Refresh weather">
              ⟳
            </Button>
          </div>
        )}

        {status === "error" && (
          <div className="error-inline">
            <span className="error-text" role="alert">
              {error || "Failed to load"}
            </span>
            <Button variant="danger" size="sm" onClick={refetch}>
              Retry
            </Button>
          </div>
        )}
      </div>

      <button
        onClick={() => onRemove(location.id)}
        className="remove-button"
        aria-label={`Remove ${location.name}`}
      >
        ×
      </button>
    </li>
  );
}

export function SavedLocations({ locations, onRemove }: SavedLocationsProps) {
  const [state, dispatch] = useReducer(savedLocationsReducer, locations);

  useEffect(() => {
    dispatch({ type: "SET_ALL", payload: locations });
  }, [locations]);

  return (
    <section className="saved-locations" aria-label="Saved locations">
      <h2>Saved Locations</h2>
      {state.length === 0 ? (
        <p className="empty-message">
          No saved locations yet. Search for a city and add it to your list.
        </p>
      ) : (
        <ul className="locations-list" role="list">
          {state.map((location) => (
            <SavedLocationItem key={location.id} location={location} onRemove={onRemove} />
          ))}
        </ul>
      )}
    </section>
  );
}

export { savedLocationsReducer };
export type { SavedLocationsState, SavedLocationsAction };
