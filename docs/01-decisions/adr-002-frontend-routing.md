# ADR-002: React 19 and the TanStack Ecosystem

## Status

Accepted

## Context

The frontend application needs to render a high-fidelity repository dashboard and dedicated single-pages per repository. It must handle data queries, mutations, complex URL search parameters (for dashboard filtering), and manage heavy lists of repositories without performance degradation.

## Options Considered

### Option 1: React 18 + React Router + Context API

- **Pros**: Industry-standard setup, high compatibility with pre-built component libraries.
- **Cons**: Lacks build-time routing type-safety, manual data-fetching logic boilerplate, potential performance lags with heavy lists.
- **Reversibility**: Medium.

### Option 2: React 19 + TanStack Router, TanStack Query, TanStack Form, and TanStack Virtual (Chosen)

- **Pros**:
  - **React 19**: Bleeding-edge Concurrent features, native form actions, and advanced hook support.
  - **TanStack Router**: 100% type-safe routing, path parameters, and search parameter validation.
  - **TanStack Query (v5)**: Excellent cache management, automatic stale-time refetching, and synchronous mutations.
  - **TanStack Virtual**: Only renders elements currently visible in the user's viewport, making heavy repo lists (100+ items) render in under 10ms.
- **Cons**: Experimental nature of React 19, stricter development typing structures.
- **Reversibility**: Hard (TanStack Router's filesystem and type structure is tightly integrated).

## Decision

We accept **Option 2: React 19 + TanStack Ecosystem**.

Using React 19 positions the codebase as highly modern and future-proof. The TanStack suite gives us type-safe routing, state caching, virtualization for list performance, and robust form validation, ensuring a production-grade user experience.

## Consequences

- **Positive**:
  - Zero broken internal links at build time.
  - Automatic URL query-string parsing and validation (search, filter, sort).
  - Virtualized lists for lag-free performance.
- **Negative**:
  - Steep learning curve for strict TanStack search parameter validation.
  - Occasional React 19 peer-dependency warnings.
- **Neutral**:
  - We will defer experimental libraries like TanStack DB and TanStack Pacer until they mature further.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: ADR-001 (Backend Framework)
- **Blocks**: ADR-005 (Styling System), ADR-006 (Tooling & Quality)
