# AI Assistant Guidelines

## Core Principles

### 3. Decision Journal (CHANGELOG.md)

Every session must append entries documenting:

- What was built/changed
- Decisions made and alternatives considered
- Rationale for choices
- Concepts explained by AI
- Trade-offs and consequences

## Key Decision Areas

### State Management: useState vs useReducer

**Question**: For saved locations collection with per-item fetch lifecycle, which tool?

**Options**:

- **useState**: Simple setters for arrays. Works but leads to prop drilling and scattered update logic.
- **useReducer**: Centralized dispatch with typed actions. Pure reducer functions are testable in isolation.

**Recommendation**: useReducer when lifecycle has multiple states (idle/loading/success/error) and item-level transitions. Document choice in CHANGELOG.md.

### Custom Hooks vs Inline Logic

**Question**: When does logic deserve its own hook?

**Extract hook when**:

- Logic is reused (e.g., `useLocalStorage` used in multiple places)
- Logic is complex (e.g., `useWeather` handles fetch + AbortController + state)
- Logic needs isolated testing (e.g., `useDebounce`)

**Keep inline when**:

- Logic is single-use and simple
- Extraction would fragment related state

### Testing Strategy

**User-visible behavior** (test):

- Rendering outputs (text, roles, labels)
- User interactions (clicks, typing, form submission)
- State changes visible to user (loading spinners, error messages)

**Implementation details** (don't test):

- Internal state variables
- Specific function calls (mock only at boundaries)
- Class names (unless styling is the feature)

## Project Structure

```
src/
├── api/          # External API calls (Open-Meteo)
├── components/   # UI components
├── hooks/        # Custom hooks (useWeather, useLocalStorage, useDebounce)
├── types/        # TypeScript type definitions
├── utils/        # Pure utility functions
└── test/         # Test setup
```

## Conventions

- **No `any` types** - use `unknown` and narrow, or proper types
- **No `ts-ignore`** - fix the type error
- **No class components** except ErrorBoundary (React requirement)
- **No component libraries** - build with HTML/CSS
- **Functional components only** - with hooks
- **TypeScript strict mode** - all strict checks enabled

## Documentation

- **CHANGELOG.md**: Append-only decision journal. Each entry includes date, changes, decisions with rationale.
- **docs/**: Decision records for major architectural choices (see docs/*.md)
- **Code comments**: Minimal - explain "why", not "what". Prefer self-documenting code.
