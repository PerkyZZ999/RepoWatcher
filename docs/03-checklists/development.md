# Development Checklist

Generated from locked ADRs. This is a living document — update items as work progresses.

---

## Phase 1: Foundation (Monorepo & Base Config)

| #       | Task                             | ADR     | Done Criterion                                                                                             | Blockers | Status |
| ------- | -------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------- | -------- | ------ |
| **1.1** | Configure Bun Workspace          | ADR-001 | Create `package.json` with workspace configuration (`apps/web`, `apps/api`, `packages/db`).                | None     | [x]    |
| **1.2** | Install Core Tooling & Scripts   | ADR-006 | Install `oxlint`, `oxfmt`, `fallow`, and set up pre-commit workspace scripts.                              | None     | [x]    |
| **1.3** | Initialize Turso & Drizzle Layer | ADR-003 | Create `packages/db`, write the Drizzle schema, configure local SQLite migration pipelines.                | None     | [x]    |
| **1.4** | Scaffold Elysia Backend          | ADR-001 | Initialize `apps/api` with Bun `Bun.serve` and Elysia route schema validation.                             | 1.1      | [x]    |
| **1.5** | Configure BetterAuth Server      | ADR-004 | Configure Drizzle adapter, GitHub OAuth variables, and BetterAuth server instance.                         | 1.3, 1.4 | [x]    |
| **1.6** | Scaffold React 19 Frontend       | ADR-002 | Initialize `apps/web` with Vite, TailwindCSS v4.3, and basic TanStack Router.                              | 1.1      | [x]    |
| **1.7** | Configure Eden Client            | ADR-001 | Export Elysia routing types from `apps/api` and connect the Eden client in `apps/web` with full TS typing. | 1.4, 1.6 | [x]    |

---

## Phase 2: Core Features (MVP)

| #       | Task                          | ADR     | Done Criterion                                                                                    | Blockers | Status |
| ------- | ----------------------------- | ------- | ------------------------------------------------------------------------------------------------- | -------- | ------ |
| **2.1** | GitHub OAuth Onboarding Flow  | ADR-004 | Users can securely log in via GitHub, generating sessions, user accounts, and credentials.        | Phase 1  | [x]    |
| **2.2** | Daily Background Traffic Sync | ADR-003 | Implement worker that queries GitHub Traffic API (views/clones) and performs conditional upserts. | 2.1      | [x]    |
| **2.3** | Unified Insights API          | ADR-001 | Elysia endpoint returning aggregated dashboard views, clones, stars, and source referrers.        | 2.2      | [x]    |
| **2.4** | Unified Frontend Dashboard    | ADR-002 | React dashboard displaying total metrics, repository grid, sorting, filtering, and search.        | 2.3      | [x]    |
| **2.5** | Single Repository Detail API  | ADR-001 | Elysia endpoint returning detailed daily historical records for a specific repository.            | 2.2      | [x]    |
| **2.6** | Single Repository Detail Page | ADR-002 | React page displaying daily traffic trends, star counts, referrers, and paths in detailed charts. | 2.5      | [x]    |
| **2.7** | List Virtualization           | ADR-002 | Wrap dashboard repository lists with TanStack Virtual to handle high repo counts.                 | 2.4      | [x]    |

---

## Phase 3: Quality & Audit Gates

| #       | Task                          | ADR            | Done Criterion                                                                          | Blockers | Status |
| ------- | ----------------------------- | -------------- | --------------------------------------------------------------------------------------- | -------- | ------ |
| **3.1** | TypeScript Strict Compilation | AGENTS.md      | Workspace compiling with zero errors under `tsc --noEmit`.                              | Phase 2  | [x]    |
| **3.2** | Oxlint and Oxfmt Verification | ADR-006        | Zero lint warnings or format errors reported by Oxlint and Oxfmt across the workspace.  | Phase 2  | [x]    |
| **3.3** | Fallow Dead-Code Detection    | ADR-006        | Running `fallow` reports zero unused exports or orphan files.                           | Phase 2  | [x]    |
| **3.4** | Security Token Encryption     | ADR-004        | Validate that GitHub user access tokens stored in the database are fully encrypted.     | 2.1      | [x]    |
| **3.5** | Performance Audit             | AGENTS.md      | Evlog records p95 < 150ms for API calls; DevTools records LCP < 1.2s on frontend.       | Phase 2  | [x]    |
| **3.6** | Accessibility (a11y) Audit    | CONSTRAINTS.md | Run Chrome DevTools a11y audit, verifying WCAG 2.1 AA keyboard/focus controls on ArkUI. | 2.4, 2.6 | [x]    |

---

## Phase 4: Polish & Deploy

| #       | Task                        | ADR       | Done Criterion                                                                                | Blockers | Status |
| ------- | --------------------------- | --------- | --------------------------------------------------------------------------------------------- | -------- | ------ |
| **4.1** | Centralized Error Handling  | AGENTS.md | Wrap Elysia routing and React queries in clean UI error boundaries showing friendly messages. | Phase 3  | [x]    |
| **4.2** | Evlog Observability Logs    | ADR-006   | Verify clean NDJSON production output capturing request counts and cron sync performance.     | Phase 3  | [x]    |
| **4.3** | Final Production Build      | ADR-001   | Compile Vite frontend static assets and Bun API server, testing production execution.         | Phase 3  | [x]    |
| **4.4** | Headless Browser Refinement | AGENTS.md | Review visual styling, spacing, responsive layouts and charts with Selenium headless audits.  | Phase 3  | [x]    |

---

## Review Milestones

| Date           | Milestone                 | What to Review                                                                                          |
| -------------- | ------------------------- | ------------------------------------------------------------------------------------------------------- |
| **2026-09-01** | Tech Stack Health Check   | Assess Elysia & Bun scaling, BetterAuth compatibility updates, and TanStack Router performance.         |
| **2026-09-01** | SQLite Performance Review | Monitor SQLite index performance, file sizes, and transaction duration under higher time-series counts. |
