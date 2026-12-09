import { useState, useCallback, useEffect, useRef } from "react";
import { searchCities } from "../api/weather";
import { useDebounce } from "../hooks/useDebounce";
import type { GeocodingResult, Units } from "../types";

interface SearchBarProps {
  onSearch: (city: GeocodingResult, units: Units) => void;
  onUnitsChange?: (units: Units) => void;
  units?: Units;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
}

export function SearchBar({
  onSearch,
  onUnitsChange,
  units: controlledUnits,
  disabled,
  value: controlledValue,
  onChange,
}: SearchBarProps) {
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<GeocodingResult[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [submitStatus, setSubmitStatus] = useState<"idle" | "loading">("idle");
  const [localUnits, setLocalUnits] = useState<Units>("metric");
  const requestIdRef = useRef(0);

  const isControlled = controlledValue !== undefined;
  const displayValue = isControlled ? controlledValue : query;
  const setDisplayValue = useCallback(
    (value: string) => {
      if (!isControlled) {
        setQuery(value);
      }
      onChange?.(value);
    },
    [isControlled, onChange],
  );

  const isUnitsControlled = controlledUnits !== undefined;
  const displayUnits = isUnitsControlled ? controlledUnits : localUnits;
  const debouncedValue = useDebounce(displayValue, 300);

  useEffect(() => {
    if (debouncedValue.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    const requestId = ++requestIdRef.current;
    let cancelled = false;

    const run = async () => {
      setStatus("loading");
      setError(null);

      try {
        const results = await searchCities(debouncedValue);
        if (cancelled || requestIdRef.current !== requestId) return;
        setSuggestions(results);
        setShowSuggestions(results.length > 0);
        setStatus("idle");
      } catch (err) {
        if (cancelled || requestIdRef.current !== requestId) return;
        if (err instanceof Error) {
          setSuggestions([]);
          setShowSuggestions(false);
          setError("Failed to search cities. Please try again.");
        }
        setStatus("idle");
      }
    };

    run();

    return () => {
      cancelled = true;
      requestIdRef.current++;
    };
  }, [debouncedValue]);

  const handleClear = useCallback(() => {
    setDisplayValue("");
    setSuggestions([]);
    setShowSuggestions(false);
    setError(null);
  }, [setDisplayValue]);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const selected = suggestions.find((s) => s.name.toLowerCase() === displayValue.toLowerCase());
      if (selected) {
        setSubmitStatus("loading");
        onSearch(selected, displayUnits);
        setTimeout(() => setSubmitStatus("idle"), 500);
      } else if (displayValue.trim()) {
        setError("Please select a city from the suggestions");
      }
    },
    [displayValue, suggestions, onSearch, displayUnits],
  );

  const handleSuggestionClick = useCallback(
    (suggestion: GeocodingResult) => {
      setDisplayValue(suggestion.name);
      setSuggestions([]);
      setShowSuggestions(false);
      setSubmitStatus("loading");
      onSearch(suggestion, displayUnits);
      setTimeout(() => setSubmitStatus("idle"), 500);
    },
    [onSearch, displayUnits, setDisplayValue],
  );

  const handleBlur = useCallback(() => {
    setTimeout(() => setShowSuggestions(false), 200);
  }, []);

  const highlightMatch = (text: string, query: string) => {
    if (!query.trim()) return <span>{text}</span>;
    const parts = text.split(new RegExp(`(${query})`, "gi"));
    return (
      <span>
        {parts.map((part, i) =>
          part.toLowerCase() === query.toLowerCase() ? (
            <mark key={i}>{part}</mark>
          ) : (
            <span key={i}>{part}</span>
          ),
        )}
      </span>
    );
  };

  const isLoading = submitStatus === "loading";

  return (
    <form onSubmit={handleSubmit} className="search-bar">
      <div className="search-input-group">
        <label htmlFor="city-search" className="visually-hidden">
          Search for a city
        </label>
        <input
          id="city-search"
          type="text"
          value={displayValue}
          onChange={(e) => setDisplayValue(e.target.value)}
          onBlur={handleBlur}
          placeholder="Enter city name..."
          disabled={disabled || isLoading}
          aria-autocomplete="list"
          aria-expanded={showSuggestions}
        />
        {status === "loading" && (
          <span className="loading-spinner" role="status" aria-live="polite" />
        )}
        {displayValue && !disabled && !isLoading && (
          <button
            type="button"
            onClick={handleClear}
            className="clear-button"
            aria-label="Clear search"
          >
            ×
          </button>
        )}

        {showSuggestions && suggestions.length > 0 && (
          <ul className="suggestions-list" role="listbox">
            {suggestions.map((suggestion) => (
              <li
                key={`${suggestion.latitude}-${suggestion.longitude}`}
                role="option"
                onClick={() => handleSuggestionClick(suggestion)}
                className="suggestion-item"
              >
                {highlightMatch(`${suggestion.name}, ${suggestion.country}`, displayValue)}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="search-controls">
        <fieldset className="units-selector">
          <legend>Units</legend>
          <label>
            <input
              type="radio"
              name="units"
              value="metric"
              checked={displayUnits === "metric"}
              onChange={() => {
                if (!isUnitsControlled) setLocalUnits("metric");
                onUnitsChange?.("metric");
              }}
              disabled={disabled || isLoading}
            />
            <span>°C (Metric)</span>
          </label>
          <label>
            <input
              type="radio"
              name="units"
              value="imperial"
              checked={displayUnits === "imperial"}
              onChange={() => {
                if (!isUnitsControlled) setLocalUnits("imperial");
                onUnitsChange?.("imperial");
              }}
              disabled={disabled || isLoading}
            />
            <span>°F (Imperial)</span>
          </label>
        </fieldset>

        <button
          type="submit"
          disabled={disabled || !displayValue.trim() || isLoading}
          className="search-button"
        >
          {submitStatus === "loading" ? "Searching..." : "Search"}
        </button>
      </div>

      {error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
