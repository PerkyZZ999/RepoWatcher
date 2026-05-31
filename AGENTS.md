# AGENTS.md — Project Coding Constitution

> This file governs how AI agents write code for this project.
> It overrides general knowledge with project-specific rules derived from
> locked architectural decisions (ADRs).

---

## Tech Stack Rules

### 1. Core Framework & API
- **Use**: Bun v1.3+ and ElysiaJS v1.1+ (Monorepo Workspace structure)
- **Style**: REST API backend with Elysia, frontend SPA with React 19
- **Type Safety**: Elysia **Eden Treaty** for 100% end-to-end client-server type sharing
- **Never use**: Express, NestJS, Next.js, or serverless route frameworks
- **Rationale**: [ADR-001](docs/01-decisions/adr-001-backend-framework.md)

### 2. Frontend, Routing & State
- **Use**: React 19 + TanStack Router (v1) + TanStack Query (v5) + TanStack Form (v0) + TanStack Virtual
- **Data Loaders**: Utilize TanStack Router `loader` properties mapped directly to TanStack Query pre-fetches
- **State Caching**: Configure TanStack Query with `staleTime: 300000` (5 minutes) for all server state
- **Never use**: React Router, standard Context API for data fetching, or heavy non-virtualized lists
- **Rationale**: [ADR-002](docs/01-decisions/adr-002-frontend-routing.md)

### 3. Database & ORM
- **Use**: Turso Database (libSQL) + Drizzle ORM
- **Local Dev**: Local SQLite file (`local.db`)
- **Query Writing**: Use Drizzle ORM schemas. Write SQL transactions (`db.transaction`) for all bulk operations
- **Never use**: PostgreSQL, Prisma, raw SQL strings (unless writing custom SQLite upsert conditions in migrations)
- **Rationale**: [ADR-003](docs/01-decisions/adr-003-database-orm.md)

### 4. Authentication
- **Use**: BetterAuth (GitHub Provider)
- **Session Style**: Secure, encrypted HTTP-only cookie-based sessions managed by Elysia middleware
- **Credentials**: Access tokens stored securely and encrypted in the Turso `account` table
- **Never use**: Auth.ts / NextAuth, custom JWT session implementations
- **Rationale**: [ADR-004](docs/01-decisions/adr-004-authentication.md)

### 5. Styling
- **Use**: TailwindCSS v4.3 + ArkUI (Headless Components)
- **Tokens**: Custom HSL color palettes and modern glassmorphism utility classes defined inside `index.css`
- **Never use**: Pre-styled Shadcn UI (Radix), TailwindCSS v3
- **Rationale**: [ADR-005](docs/01-decisions/adr-005-styling.md)

### 6. Tooling & Observability
- **Use**: Evlog (structured NDJSON logs), Oxlint & Oxfmt (Rust-based linter/formatter), Fallow (dead code detector)
- **Never use**: `console.log` in production, standard Prettier or slow ESLint setups
- **Rationale**: [ADR-006](docs/01-decisions/adr-006-observability-tooling.md)

---

## Code Patterns

### 1. SQLite Metric Sync Upsert Pattern
* **Rule**: Daily cron fetches of views and clones must use **conditional SQL upsert structures**. Since views and clones may be synced separately, you **must not** overwrite one metric with `0` or `null` when updating the other.
* **SQL Pattern**:
  ```sql
  INSERT INTO repo_traffic_daily (repo_id, date, views, clones)
  VALUES (?, ?, ?, ?)
  ON CONFLICT(repo_id, date) DO UPDATE SET
    views = CASE WHEN excluded.views > 0 THEN excluded.views ELSE repo_traffic_daily.views END,
    clones = CASE WHEN excluded.clones > 0 THEN excluded.clones ELSE repo_traffic_daily.clones END
  ```
* **Rationale**: Validated during spike-validation (`spike/github-traffic-api` findings).

### 2. Elysia Route Schema Validation
* **Rule**: All Elysia route input and output schemas must utilize TypeBox (Elysia's default `t` validator) to ensure strict runtime shape checks.
* **Eden Client Integration**: Share the Elysia type signature (e.g. `export type App = typeof app`) for direct Eden client import in the React app.

### 3. Evlog Structured Logging
* **Rule**: Server HTTP operations, worker sync events, database exceptions, and OAuth callbacks must be logged using structured NDJSON format via Evlog.
* **Schema**: Logs must contain `action`, `status`, `durationMs`, and `error` keys where appropriate.

---

## Quality Gates

### 1. Type Safety
- Strict TypeScript compiler mode is **enabled**.
- Use of `any` types is **strictly forbidden**. Explicit types or generic parameters are required.
- Runtime schemas required for all backend request payloads, parameters, and query arguments.

### 2. Pre-Commit Verification
Before any Git commit, the following command suite must be run locally:
1. `bun run lint` (triggering Oxlint)
2. `bun run format:check` (triggering Oxfmt checks)
3. `bun run clean:check` (triggering Fallow dead-code analysis)
4. `bun run typecheck` (triggering standard `tsc --noEmit` check)

### 3. Performance Budget
- **API Response Latency**: p95 < 150ms for all Elysia routing endpoints.
- **Client Render Speed**: Initial loading Core Web Vitals LCP < 1.2s.

---

## Decision Boundaries

- **Dependency Policy**: Do not install any core NPM dependencies without checking alignment against locked ADRs. Allowed dependencies: `elysia`, `@better-auth/elysia`, `drizzle-orm`, `libsql`, `@tanstack/react-router`, `@tanstack/react-query`, `@ark-ui/react`, `@tailwindcss/vite`, `evlog`, `zod`.
- **Architectural Boundaries**: No serverless APIs, no alternate ORM files, no Docker server overhead.

---

## Revisit Triggers

Escalate to the user and flag for ADR amendment if:
1. SQLite daily traffic metrics aggregations result in write bottleneck queues (approaching >20 concurrent write-locks).
2. React 19 exhibits persistent typing incompatibilities with ArkUI or TanStack Router that cannot be resolved with native type declaration overrides.
3. Evlog traces highlight rate limits being exhausted on user repos, requiring token-pooling design revisions.
