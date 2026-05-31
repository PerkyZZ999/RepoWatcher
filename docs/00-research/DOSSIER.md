# RepoWatcher Technical Research Dossier

This research dossier evaluates the selected technology stack for RepoWatcher, validating candidates against defined project constraints and success criteria.

---

## Executive Summary

RepoWatcher is designed as a full-stack, edge-native repository insights dashboard. The primary technical challenges include securing user GitHub tokens, bypassing GitHub's 14-day traffic retention limit by persisting daily metrics in a database, and delivering a visually stunning, ultra-responsive single-page dashboard.

This dossier analyzes a modern, high-performance tech stack built on top of the **Bun** runtime. By pairing **ElysiaJS** on the backend with **React 19** and the **TanStack suite** on the frontend, and persisting analytics using **Drizzle ORM** with **Turso Database**, we achieve an incredibly fast development loop, end-to-end type safety, and minimal hosting costs.

---

## Decision Points & Candidates Evaluation

### 1. Frontend & Routing Layer

- **Selected Candidate**: React 19 + TanStack Router (v1) + TanStack Query (v5) + TanStack Virtual
- **Alternatives Considered**: React 18 + React Router v6

#### Evaluation

- **React 19**: Brings support for native Server Functions, the `use` hook, improved form action states, and custom elements. Compatible with React 19-ready UI libraries.
- **TanStack Router**: Provides full type safety for routing, path parameters, and search parameters. This prevents broken internal links at compile time, which is crucial for the single-page-per-repo views.
- **TanStack Query**: Best-in-class caching, background refetching, and synchronization state management. Essential for querying GitHub API data and Turso database metrics.
- **TanStack Virtual**: Solves performance issues when rendering long lists of repositories (users with 100+ active repos) by only rendering visible DOM elements.
- **TanStack Form / Table / DB / Pacer**:
  - **TanStack Form (v0)**: Lightweight, type-safe form management. Excellent for filtering and user settings.
  - **TanStack Table (v8) [Maybe]**: Helpful if we need advanced paginated/sortable tables. If simple flex grids are preferred, we can defer.
  - **TanStack DB / Pacer [Deferred]**: These are upcoming experimental libraries. We will defer them to keep the MVP stable.

| Candidate                     | Hard Constraints          | Success Criteria                     | Reversibility                               | Risk Level |
| ----------------------------- | ------------------------- | ------------------------------------ | ------------------------------------------- | ---------- |
| **React 19 + TanStack Suite** | **Pass** — 100% type-safe | **Pass** — fast client load          | Medium (Requires complete routing refactor) | Low        |
| **React 18 + React Router**   | **Pass** — compatible     | **Fail** — lacks routing type-safety | Medium                                      | Low        |

---

### 2. Styling System

- **Selected Candidate**: TailwindCSS v4 + ArkUI
- **Alternatives Considered**: TailwindCSS v3 + Radix UI (Shadcn UI)

#### Evaluation

- **TailwindCSS v4**: Written in Rust, offering build times up to 10x faster. It features native cascade layer support, modern CSS variable-first styling, and requires zero configuration.
- **ArkUI**: A headless, unstyled library offering complete layout flexibility. By utilizing ArkUI, we avoid the "AI-generated look" and craft a truly premium bespoke design system from scratch.

| Candidate                | Hard Constraints              | Success Criteria                        | Reversibility                       | Risk Level |
| ------------------------ | ----------------------------- | --------------------------------------- | ----------------------------------- | ---------- |
| **Tailwind v4 + ArkUI**  | **Pass** — extremely flexible | **Pass** — bespoke luxury UI            | High (Styled at component boundary) | Low        |
| **Tailwind v3 + Shadcn** | **Pass** — functional         | **Fail** — generic dashboard aesthetics | High                                | Low        |

---

### 3. Database & ORM

- **Selected Candidate**: Turso Database (libSQL) + Drizzle ORM
- **Alternatives Considered**: PostgreSQL + Prisma

#### Evaluation

- **Turso Database**: A serverless, distributed SQLite-compatible database built on libSQL. It has ultra-low read latency (perfect for edge runtimes) and a generous free tier of 500 databases / 8GB total storage.
- **Drizzle ORM**: Unlike Prisma, Drizzle does not require a heavy query engine binary. It compiles directly to SQL queries, making it highly lightweight and fast inside Bun and edge environments.

| Candidate               | Hard Constraints               | Success Criteria       | Reversibility                      | Risk Level |
| ----------------------- | ------------------------------ | ---------------------- | ---------------------------------- | ---------- |
| **Turso + Drizzle ORM** | **Pass** — edge native         | **Pass** — p95 < 150ms | Medium (SQL dialects are standard) | Low        |
| **PostgreSQL + Prisma** | **Fail** — heavy binary engine | **Pass** — functional  | Medium                             | Medium     |

---

### 4. Authentication

- **Selected Candidate**: BetterAuth (GitHub OAuth Provider)
- **Alternatives Considered**: NextAuth / Auth.ts, Custom OAuth Flow

#### Evaluation

- **BetterAuth**: A modern, framework-agnostic TypeScript authentication system with first-class support for ElysiaJS and React. It comes with native database adapters for Drizzle and Turso, and provides a built-in session engine using HTTP-only cookies.
- **GitHub Provider**: Essential to link the user's GitHub account and securely obtain the `access_token` with `repo` scope to fetch traffic data.

| Candidate      | Hard Constraints                   | Success Criteria      | Reversibility                          | Risk Level |
| -------------- | ---------------------------------- | --------------------- | -------------------------------------- | ---------- |
| **BetterAuth** | **Pass** — secure session storage  | **Pass** — fast setup | Hard (Auth models touch DB and client) | Low        |
| **Auth.ts**    | **Fail** — poor Elysia integration | **Pass** — functional | Hard                                   | Medium     |

---

### 5. Logging, Analysis & Tooling

- **Selected Candidates**: Evlog (structured logging), Oxlint & Oxfmt (linting & formatting), Fallow (dead code)

#### Evaluation

- **Evlog**: Outputs clean, structured NDJSON logs. It is invaluable for tracking HTTP request durations, database performance, background sync workers, and error tracing.
- **Oxlint & Oxfmt**: Written in Rust, running 50-100x faster than ESLint/Prettier. It keeps the workspace extremely clean with sub-second feedback loops during development.
- **Fallow**: Scans for dead code and unused exports, helping us comply with our soft constraint of keeping the codebase highly optimized and readable.

---

## Risk Assessment of the Selected Stack

1. **GitHub API Rate Limits (Medium Risk)**:
   - _Problem_: Fetching traffic metrics for all users’ repos every day might hit GitHub's 5,000/hr limit if one user has hundreds of repositories, or if many users register.
   - _Mitigation_: We will implement a background job queue with token pooling, staggering the sync operations, and caching aggressively.
2. **React 19 & BetterAuth Compatibility (Low Risk)**:
   - _Problem_: React 19 is relatively new, and some ecosystem libraries might throw peer dependency warnings.
   - _Mitigation_: BetterAuth is fully framework-agnostic and utilizes standard TS fetch interfaces, which ensures perfect compatibility. We will use native HTML elements and ArkUI for headless UI rendering, bypassing React 19 UI component library issues.

---

## Open Questions

1. **How should we structure the Bun Workspace?**
   - _Proposal_: A monorepo containing `apps/web` (React SPA), `apps/api` (Elysia API + Background worker), and `packages/db` (shared Drizzle schema and client).
2. **Should we use TanStack Table?**
   - _Analysis_: TanStack Table is highly valuable if we implement a complex sortable/paginated multi-repository overview table. We will defer the final selection of TanStack Table to the ADR stage, planning to build the initial dashboard with simple, flex-based CSS components.
3. **Turso Local Development vs. Production Cloud**:
   - _Analysis_: We will use a local SQLite file for development (`local.db`) and a remote Turso DB in production, swap-configured via environment variables.

---

## Next Steps

We will proceed to Phase 3: **`grill-with-docs`**, where we will formally document architectural decisions (ADRs) and grill them to ensure perfect alignment with project requirements.
