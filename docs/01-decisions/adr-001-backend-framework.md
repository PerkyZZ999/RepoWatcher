# ADR-001: Bun Runtime & ElysiaJS Backend Framework

## Status

Accepted

## Context

We need a backend environment to securely manage GitHub OAuth credentials, store user data, and run automated cron background workers to pull and persist repository traffic data (since GitHub only retains this data for 14 days). We need this backend to be extremely fast, light on resources, and highly integrated with TypeScript.

## Options Considered

### Option 1: Node.js + Express

- **Pros**: Industry standard, massive community, battle-tested.
- **Cons**: Slower start times, requires extra transpiration tooling (ts-node/esbuild), lacks modern built-in features (fetch, websockets, hot-reload).
- **Reversibility**: Hard (requires changing framework logic).

### Option 2: Bun + ElysiaJS (Chosen)

- **Pros**:
  - **ElysiaJS** is designed from the ground up for Bun's HTTP engine, matching or exceeding the speed of Go/Rust frameworks.
  - Native TypeScript execution (zero config build step).
  - Native support for Elysia **Eden Treaty**, providing 100% end-to-end client-server type safety.
  - Built-in SQLite support and fast startup times.
- **Cons**: Niche ecosystem compared to Express, but growing rapidly.
- **Reversibility**: Hard (Elysia routing structure is highly specific).

### Option 3: Next.js API Routes (Serverless)

- **Pros**: Single full-stack framework, simple routing.
- **Cons**: Serverless cold starts, complex background worker/cron task setups, more expensive database connections (requires connection pooling proxies).
- **Reversibility**: Hard.

## Decision

We accept **Option 2: Bun + ElysiaJS** as our core backend environment.

ElysiaJS running on Bun provides ultra-low latency API endpoints, native Bun speed, and simple support for long-running cron jobs (essential for our daily GitHub sync). Through Eden Treaty, our frontend client will have direct, autocompleted type definitions of all API routes, schemas, and responses without running any code-generation steps.

## Consequences

- **Positive**:
  - Direct end-to-end type safety between `apps/api` and `apps/web`.
  - Zero-compilation TypeScript execution locally.
  - Lightweight and fast background workers.
- **Negative**: Smaller community than Express/NestJS, meaning fewer off-the-shelf plugins (mitigated by Bun's Node compatibility layer).
- **Neutral**: Requires monorepo management via Bun Workspaces.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: Inception constraints
- **Blocks**: ADR-002 (Frontend Framework), ADR-003 (Database), ADR-004 (Authentication)
