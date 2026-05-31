# ADR-003: Turso Database and Drizzle ORM

## Status

Accepted (Validated by `spike/github-traffic-api` on 2026-05-31)

## Context

We need a database to store user records, linked GitHub account metadata, and daily time-series repository insights (views, clones, stars history, referrers, paths). The database must be lightweight, scale well in edge-native runtimes, cost $0 to deploy, and integrate seamlessly with TypeScript.

## Options Considered

### Option 1: PostgreSQL + Prisma

- **Pros**: Traditional industry standard, full support for massive relational and analytical workloads.
- **Cons**: High hosting cost, server management overhead, slow build/cold starts due to Prisma's heavy query-engine binary in serverless/edge environments.
- **Reversibility**: Medium.

### Option 2: Turso Database (libSQL) + Drizzle ORM (Chosen)

- **Pros**:
  - **Turso**: Built on libSQL (SQLite fork designed for serverless). Fast read speeds, global edge distribution, and a highly generous free tier (8GB storage).
  - **Drizzle ORM**: Extremely lightweight SQL-like ORM. Zero query-engine overhead, direct compile-to-SQL execution, and native support for Bun and SQLite/libSQL.
- **Cons**: SQLite does not support highly complex database-level analytical operations (e.g. standard window functions can be trickier, though libSQL expands on standard SQLite). SQLite is single-writer, meaning high-concurrency write bottlenecks are possible.
- **Reversibility**: Medium (standard SQL schema remains relatively portable).

## Decision

We accept **Option 2: Turso Database + Drizzle ORM**.

Turso eliminates database server hosting costs and provides sub-millisecond edge latency. Drizzle ORM gives us type-safe schemas and fast SQL queries without bloated libraries, matching Bun's lightweight and high-performance philosophy. The write volumes of RepoWatcher (daily syncs per user) are extremely small, making SQLite's single-writer architecture a non-issue.

## Consequences

- **Positive**:
  - Zero database hosting costs.
  - Sub-millisecond database queries locally and in production.
  - Simple local development setup (using a standard SQLite `.db` file).
- **Negative**:
  - Must manage migrations and database client setup via Drizzle CLI manually.
- **Neutral**:
  - We will use SQLite's time-series aggregations via clean SQL queries rather than heavy ORM layers.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: ADR-001 (Backend Framework)
- **Blocks**: ADR-004 (Authentication)
