# ADR-006: Observability, Linter, and Code Quality Tooling

## Status

Accepted

## Context

We need strict observability (logging, request latency, database checks) to trace performance across the API and frontend loader layers, and rapid static analysis tools to maintain a highly optimized, clean, and bug-free monorepo codebase.

## Options Considered

### Option 1: Winston/Pino (Logging) + ESLint/Prettier (Linting)

- **Pros**: Standard setups, massive rulesets, high ecosystem compatibility.
- **Cons**: Slower execution. ESLint and Prettier can take several seconds to run, dragging down developer feedback cycles. Logging libraries can be bulky.
- **Reversibility**: Easy.

### Option 2: Evlog, Oxlint & Oxfmt, and Fallow (Chosen)

- **Pros**:
  - **Evlog**: Modern high-performance structured logging, printing clean NDJSON logs for request/response metrics, server operations, and background jobs.
  - **Oxlint / Oxfmt**: Written in Rust, running 50-100x faster than ESLint. Instantly scans and formats files in sub-milliseconds.
  - **Fallow**: Scans for dead code, unused exports, and orphan files, enforcing clean structures.
- **Cons**: Smaller ecosystem of custom rules, occasional JSX/TS syntax edge-cases (can be supplemented with minor ESLint rule overlays if needed).
- **Reversibility**: Easy (tooling configurations do not touch core business logic).

## Decision

We accept **Option 2: Evlog, Oxlint & Oxfmt, and Fallow**.

Using ultra-fast Rust-based tooling (Oxlint/Oxfmt) matches the high-speed developer experience of Bun. Evlog ensures that all HTTP and background query performance metrics are fully logged and structured. Fallow prevents dead-code accumulation, helping us keep the RepoWatcher repository lightweight and highly maintainable.

## Consequences

- **Positive**:
  - Sub-second code checks and formatting cycles.
  - Structured, queryable logs for debugging HTTP routing and background crons.
  - Automatic detection of dead exports or code files.
- **Negative**:
  - Niche linter rules might require manually bypassing minor type constraints.
- **Neutral**:
  - We will set up a root command script to run oxlint, oxfmt, and fallow sequentially during pre-commits.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: ADR-002 (Frontend & Routing)
- **Blocks**: None
