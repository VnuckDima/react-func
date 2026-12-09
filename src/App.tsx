import { useState, useCallback } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { SearchBar } from "./components/SearchBar";
import { WeatherCard } from "./components/WeatherCard";
import { SavedLocations } from "./components/SavedLocations";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Button } from "./components/Button";
import type { SavedLocation, Units, GeocodingResult, Status } from "./types";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
}

export function App() {
  const [savedLocations, setSavedLocations] = useLocalStorage<SavedLocation[]>(
    "saved-locations",
    [],
  );
  const [searchInput, setSearchInput] = useState("");
  const [units, setUnits] = useState<Units>("metric");
  const [currentWeather, setCurrentWeather] = useState<{
    city: GeocodingResult | null;
    status: Status;
    error: string | null;
  }>({
    city: null,
    status: "idle",
    error: null,
  });

  const handleSearch = useCallback((city: GeocodingResult, _units: Units) => {
    setCurrentWeather({
      city,
      status: "loading",
      error: null,
    });
    setSearchInput(city.name);
  }, []);

  const handleSearchInputChange = useCallback((value: string) => {
    setSearchInput(value);
  }, []);

  const handleUnitsChange = useCallback((newUnits: Units) => {
    setUnits(newUnits);
  }, []);

  const handleAddToSaved = useCallback(() => {
    if (!currentWeather.city) return;

    const newLocation: SavedLocation = {
      id: generateId(),
      name: currentWeather.city.name,
      latitude: currentWeather.city.latitude,
      longitude: currentWeather.city.longitude,
      units,
      status: "idle",
    };

    setSavedLocations((prev) => [...prev, newLocation]);
    setSearchInput("");
  }, [currentWeather.city, units, setSavedLocations]);

  const handleRemove = useCallback(
    (id: string) => {
      setSavedLocations((prev) => prev.filter((loc) => loc.id !== id));
    },
    [setSavedLocations],
  );

  return (
    <div className="app min-h-screen bg-gray-50 dark:bg-gray-900">
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 text-center">
            Weather Dashboard
          </h1>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <section
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 p-6"
          aria-label="City search"
        >
          <SearchBar
            onSearch={handleSearch}
            onUnitsChange={handleUnitsChange}
            units={units}
            value={searchInput}
            onChange={handleSearchInputChange}
          />
        </section>

        <ErrorBoundary
          fallback={
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
              Failed to load weather
            </div>
          }
        >
          <section
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700"
            aria-label="Current weather"
          >
            <WeatherCard
              cityName={currentWeather.city?.name || ""}
              latitude={currentWeather.city?.latitude ?? null}
              longitude={currentWeather.city?.longitude ?? null}
              units={units}
            />
          </section>
        </ErrorBoundary>

        {currentWeather.city && (
          <div className="text-center">
            <Button variant="secondary" onClick={handleAddToSaved}>
              Add to Saved Locations
            </Button>
          </div>
        )}

        <ErrorBoundary
          fallback={
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-6 text-center text-red-600 dark:text-red-400">
              Failed to load saved locations
            </div>
          }
        >
          <SavedLocations locations={savedLocations} onRemove={handleRemove} />
        </ErrorBoundary>
      </main>
    </div>
  );
}
