# Decision: Testing Strategy

## Context

We need to decide what to test and what not to test. Over-testing implementation details makes tests brittle. Under-testing risks bugs in user-facing features.

## Philosophy: Test User-Visible Behavior

### What IS User-Visible Behavior? (TEST THESE)

#### 1. Rendering Outputs

**Test:**

- Text content appears (`getByText`)
- Roles are correct (`getByRole('button')`, `getByRole('heading')`)
- Accessibility labels present (`getByLabelText`)
- Loading states show spinners/messages
- Error messages display

**Example:**

```typescript
// ✅ GOOD: User sees the temperature
expect(screen.getByText("20°C")).toBeInTheDocument();

// ✅ GOOD: User sees error message
expect(screen.getByRole("alert")).toHaveTextContent("Failed to load");
```

#### 2. User Interactions

**Test:**

- Clicking buttons triggers actions
- Typing in inputs updates values
- Selecting options from dropdowns
- Form submission behavior

**Example:**

```typescript
// ✅ GOOD: Clicking refresh calls the function
await userEvent.click(screen.getByRole("button", { name: /refresh/i }));
expect(onRefetch).toHaveBeenCalled();
```

#### 3. State Changes Visible to User

**Test:**

- Loading spinner appears/disappears
- Error states transition
- Success data displays
- Disabled states when loading

**Example:**

```typescript
// ✅ GOOD: User sees loading state
expect(screen.getByRole("status")).toBeInTheDocument();
```

### What is NOT User-Visible? (DON'T TEST THESE)

#### 1. Internal State Variables

**Don't test:**

- `useState` values directly
- Whether state variable equals specific value
- Internal boolean flags

**Example:**

```typescript
// ❌ BAD: Testing internal state
expect(result.current.status).toBe("loading"); // Internal detail

// ✅ BETTER: Test visible outcome
expect(screen.getByText("Loading...")).toBeInTheDocument();
```

#### 2. Specific Function Calls (Except Boundaries)

**Mock only at boundaries:**

- API calls (fetch)
- LocalStorage
- Timers (setTimeout)

**Don't mock:**

- Internal helper functions
- Component methods
- Utility functions used within component

**Example:**

```typescript
// ✅ GOOD: Mock API boundary
vi.spyOn(weatherApi, 'fetchCurrentWeather').mockResolvedValue(...)

// ❌ BAD: Mock internal function
vi.mock('../utils/helper'); // If helper is internal
```

#### 3. Class Names (Unless Styling is Feature)

**Don't test:**

- `expect(element).toHaveClass('active')`
- Specific CSS class combinations

**Exception:**

- If testing theme switching orconditional styling as feature
- If class indicates state (e.g., `.skeleton` for loading)

**Example:**

```typescript
// ❌ BAD: Testing CSS implementation
expect(button).toHaveClass("bg-blue-500");

// ✅ GOOD: Testing behavior
expect(button).not.toBeDisabled();
```

## Testing Pyramid Applied

### Unit Tests (Pure Logic)

**Target**: Reducer, hooks, utilities

**Examples:**

- `savedLocationsReducer` - pure function, test all actions
- `useLocalStorage` - hook logic, test storage sync
- `useWeather` - async logic, test state transitions
- `useDebounce` - timing logic, test with fake timers

**Why unit test?**

- Fast execution
- Isolated, easy to debug
- Covers edge cases

### Component Tests (User Behavior)

**Target**: Components with RTL

**Examples:**

- SearchBar: typing shows suggestions, clicking selects
- WeatherCard: displays data, shows loading, displays error
- SavedLocations: renders list, remove button works

**Why component test?**

- Verifies integration of hook + UI
- Tests accessibility (roles, labels)
- Simulates real user interactions

### Integration Tests (Minimal)

**Target**: Full flows

**Example:**

- Search city → weather loads → add to saved → appears in list

**Why minimal?**

- Slower, more brittle
- Component tests cover most cases
- Manual testing for full flows

## Mocking Strategy

### Mock Boundaries Only

**Mock:**

- `fetch` (via API module mocks)
- `localStorage`
- `AbortController` (browser API)

**Don't Mock:**

- React hooks (useState, useEffect) - they're the framework
- Child components - test integration
- Utility functions - test through usage

### Example

```typescript
// ✅ Mock API boundary only
vi.spyOn(weatherApi, 'searchCities').mockResolvedValue([...]);

// Component uses real hooks, real state, real rendering
render(<SearchBar onSearch={mockOnSearch} />);
await userEvent.type(input, 'Lon');
expect(screen.getByRole('option')).toBeInTheDocument();
```

## Coverage Thresholds

Configured in `vitest.config.ts`:

- **Statements**: 80%
- **Branches**: 50%
- **Functions**: 50%
- **Lines**: 50%

**Rationale:**

- 80% statements: Core logic should be well-tested
- 50% branches/functions: Pragmatic, allows some untested edge cases
- Focus on critical paths, not 100% coverage theater

## What We Skip Testing

### 1. Trivial Rendering

**Don't test:**

- Component renders without crashing (smoke test only)
- Static text that never changes

**Do test:**

- Conditional rendering (loading/error/success states)
- Dynamic content based on props/state

### 2. Third-party Libraries

**Don't test:**

- React's internal behavior
- Testing Library's query methods

**Do test:**

- Our usage of libraries
- Integration points

### 3. Error Boundary Recovery

**Skipped test:** "recovers when reset button clicked"
**Reason:** Requires dynamic child props to properly test reset. The reset functionality is simple (setState to false) and manually verifiable.

## Anti-patterns to Avoid

### 1. Testing Implementation Details

```typescript
// ❌ BAD: Tests internal state
expect(result.current.count).toBe(5);

// ✅ GOOD: Tests visible outcome
expect(screen.getByText("Count: 5")).toBeInTheDocument();
```

### 2. Brittle Selectors

```typescript
// ❌ BAD: Depends on CSS structure
container.querySelector(".temperature").textContent;

// ✅ GOOD: Semantic queries
screen.getByText("20°C");
screen.getByRole("heading", { name: "London" });
```

### 3. Mocking Everything

```typescript
// ❌ BAD: Mocked too much, tests mocks not code
vi.mock('../hooks/useWeather');
vi.mock('../api/weather');
vi.mock('../utils/weatherIcons');

// ✅ GOOD: Mock boundaries only
vi.spyOn(weatherApi, 'fetchCurrentWeather').mockResolvedValue(...)
```

## References

- Test files: `src/**/__tests__/*.test.{ts,tsx}`
- Setup: `src/test/setup.ts`
- Config: `vitest.config.ts`
- Library: React Testing Library (user-centric queries)
