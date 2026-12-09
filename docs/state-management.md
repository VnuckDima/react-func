# Decision: State Management for Saved Locations

## Context

The application has a collection of saved locations, each with its own fetch lifecycle:

- `idle` - not yet fetched
- `loading` - fetch in progress
- `success` - data loaded
- `error` - fetch failed

Operations needed:

- Add a location
- Remove a location
- Update status/weather for a specific location
- Load all locations from localStorage

## Options Considered

### Option A: useState

```typescript
const [locations, setLocations] = useState<SavedLocation[]>([]);

const updateStatus = (id: string, status: Status, data?: Partial<SavedLocation>) => {
  setLocations((prev) => prev.map((loc) => (loc.id === id ? { ...loc, status, ...data } : loc)));
};
```

**Pros:**

- Familiar API, simple for single updates
- No action type definitions needed
- Less boilerplate for simple cases

**Cons:**

- Update logic scattered across components
- Each component needs to know HOW to update (knows the shape of updates)
- Hard to test update logic in isolation
- Risk of inconsistent state transitions
- Prop drilling: need to pass update callbacks through component tree

### Option B: useReducer (CHOSEN)

```typescript
type Action =
  | { type: 'ADD'; payload: SavedLocation }
  | { type: 'REMOVE'; payload: string }
  | { type: 'UPDATE_STATUS'; payload: { id: string; status: Status; ... } }
  | { type: 'SET_ALL'; payload: SavedLocation[] };

const [state, dispatch] = useReducer(reducer, []);
```

**Pros:**

- **Centralized logic**: All transitions defined in one pure function
- **Testable**: Reducer is a pure function - easy unit tests
- **Type-safe**: Action types are explicit, mistakes caught at compile time
- **Predictable**: Status transitions (idle→loading→success/error) enforced in one place
- **Scalable**: Easy to add new actions (REORDER, CLEAR_ALL, etc.)
- **DevTools**: Redux DevTools can inspect actions (if using React DevTools extension)

**Cons:**

- More boilerplate (action types, reducer function)
- Learning curve for team members unfamiliar with reducers
- Overkill for very simple state

## Decision

**Chose useReducer** because:

1. **Per-item lifecycle**: Each saved location has independent fetch state. The reducer makes it clear how status transitions work.

2. **Multiple related operations**: Add, remove, update, set-all are cohesive operations on the same collection.

3. **Testability**: The reducer function can be tested without rendering components - pure function tests.

4. **Future-proof**: If we add features like "refresh all locations" or "reorder", new actions fit naturally.

## Consequences

- **Positive**: Clear state management, easy to reason about, well-tested
- **Negative**: Slightly more code upfront, but pays off in maintainability
- **Trade-off**: Accept boilerplate for better long-term maintainability

## References

- Implementation: `src/components/SavedLocations.tsx` (reducer defined inline)
- Tests: `src/components/__tests__/SavedLocations.test.tsx` (reducer tests)
- Related: `useLocalStorage` hook persists the collection
