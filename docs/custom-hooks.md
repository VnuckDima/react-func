# Decision: Custom Hooks Strategy

## Context

Several pieces of logic could either live inline in components or be extracted into custom hooks. We need criteria for when to extract.

## Criteria Applied

### Extract Hook When:

#### 1. Logic is Reused

**useLocalStorage**: Used for saved locations persistence. Could be reused for:

- Theme preference
- Search history
- User settings

Extracting allows consistent behavior across components.

#### 2. Logic is Complex

**useWeather**: Manages:

- Fetch lifecycle (idle → loading → success/error)
- AbortController for cleanup
- Unit conversion
- Error handling
- Refetch capability

This is too much state/effects for inline logic in multiple components (WeatherCard, SavedLocations items).

#### 3. Logic Needs Isolated Testing

**useDebounce**:

- Pure timing logic
- Easy to test with fake timers
- Reusable for search inputs, filters, etc.

### Keep Inline When:

#### 1. Single-use and Simple

**Form validation in SearchBar**:

- Only used in one component
- Simple conditional checks
- Extracting would fragment related state (error messages tied to form state)

#### 2. Tight Coupling to Component

**Suggestion highlighting in SearchBar**:

- Directly tied to input value and suggestions state
- Extracting would require passing many props
- Logic is only ~10 lines

## Hooks Implemented

### useLocalStorage

**File**: `src/hooks/useLocalStorage.ts`

**Responsibilities:**

- Read from localStorage on mount
- Write to localStorage on state change
- Handle JSON serialization errors gracefully
- Sync across browser tabs via `storage` event

**Why extract?**

- Reusable pattern (same as useState API)
- Complex error handling
- Cross-tab sync is non-trivial

### useWeather

**File**: `src/hooks/useWeather.ts`

**Responsibilities:**

- Fetch weather data for coordinates
- Manage loading/error/success states
- Abort in-flight requests on unmount/param change
- Convert temperatures based on units
- Provide refetch function

**Why extract?**

- Used in 2+ places (WeatherCard, SavedLocationItem)
- Complex async logic with cleanup
- State management independent of UI

### useDebounce

**File**: `src/hooks/useDebounce.ts`

**Responsibilities:**

- Delay value updates by specified ms
- Cleanup timeout on unmount

**Why extract?**

- Classic reusable pattern
- Prevents excessive API calls during typing
- Easy to test in isolation

## Trade-offs

### Extracting Hooks

**Pros:**

- Reusability
- Testability (test hook in isolation)
- Component code cleaner (focus on UI)
- Consistent behavior

**Cons:**

- Indirection (need to follow hook to understand logic)
- Potential over-abstraction for one-off logic
- More files to navigate

### Keeping Inline

**Pros:**

- Logic colocated with usage
- Easier to trace data flow
- Less boilerplate for simple cases

**Cons:**

- Duplication if logic is reused
- Component becomes bloated
- Harder to test in isolation

## Decision Rule

**Extract if**: Used in 2+ places OR logic > 30 lines OR needs isolated testing

**Keep inline if**: Single use AND simple AND tightly coupled to component state

## References

- Implementation: `src/hooks/` directory
- Tests: `src/hooks/__tests__/`
- Usage: SearchBar (useDebounce), WeatherCard (useWeather), SavedLocations (useWeather)
