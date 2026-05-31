# AGENTS.md — Project Coding Constitution

This document governs how AI agents and developer tools write code for the **RepoWatcher** repository. It contains actionable rules, monorepo architectures, setup steps, and quality gates derived from accepted architectural decisions (ADRs).

> [!IMPORTANT]
> **Documentation Index**: AI agents must refer to [docs/useful-links.md](docs/useful-links.md) to access the official documentation, repository, and developer `llms.txt` contexts for all libraries, databases, runtimes, and APIs in the RepoWatcher tech stack.

---

## 1. Project Overview

RepoWatcher is a full-stack, edge-native repository insights application designed to bypass GitHub's 14-day traffic retention limit. It links a user's GitHub account and persistently stores daily view and clone data, rendering a highly technical, minimalist dashboard.

### Core Architecture (Bun Monorepo Workspaces)
*   `apps/web`: React 19 single-page application powered by Vite, TailwindCSS v4.3, and ArkUI headless components.
*   `apps/api`: ElysiaJS REST backend running natively on Bun, managing BetterAuth cookies and daily background sync workers.
*   `packages/db`: Shared schema and database client using Drizzle ORM connecting to Turso Database (libSQL).

### Type Safety Model
We use Elysia **Eden Treaty** for 100% end-to-end type sharing. The React client (`apps/web`) directly imports the Elysia route type signature from the server (`apps/api`) to achieve complete autocompletion and compile-time API validation.

---

## 2. Setup & Development Commands

AI agents must utilize these exact Bun scripts to manage the monorepo workspace:

*   **Install Dependencies**: `bun install`
*   **Run Local Dev Suite**: `bun run dev` (Triggers concurrent dev servers for both frontend and API)
*   **Targeted Package Run**:
    *   Start API Server: `bun --filter api dev`
    *   Start Web Client: `bun --filter web dev`
*   **Format Check**: `bun run format:check` (Triggers Oxfmt check)
*   **Linter Check**: `bun run lint` (Triggers Oxlint static analysis)
*   **Dead Code Check**: `bun run clean:check` (Triggers Fallow unused export scan)
*   **TypeScript Compilation**: `bun run typecheck` (Triggers Go-based TypeScript 7.0 parallel compile `tsgo check`)


---

## 3. Database Layer & Migration Rules

*   **ORM**: Drizzle ORM (`drizzle-orm`)
*   **Client**: libSQL client (`@libsql/client`) pointing to a local SQLite file (`local.db`) in development, and remote Turso cloud in production.
*   **Generation**: `bun --filter db db:generate` (Generates Drizzle SQL migrations)
*   **Migration**: `bun --filter db db:migrate` (Applies migration script to local/cloud database)

### SQLite Metrics Sync Upsert Pattern
To prevent a views-only or clones-only background sync from wiping out the alternate metric, you **must always** use conditional SQL updates in Drizzle/SQLite.
```sql
INSERT INTO repo_traffic_daily (repo_id, date, views, clones)
VALUES (?, ?, ?, ?)
ON CONFLICT(repo_id, date) DO UPDATE SET
  views = CASE WHEN excluded.views > 0 THEN excluded.views ELSE repo_traffic_daily.views END,
  clones = CASE WHEN excluded.clones > 0 THEN excluded.clones ELSE repo_traffic_daily.clones END
```
*   **Rule**: Never overwrite view or clone values with `0` or `null` during single-metric synchronization loops.

---

## 4. Code Style & Technical Guidelines

### TypeScript 7.0 (Beta) Compiler Rules
*   **Compilation Engine**: We use `@typescript/native-preview` (`tsgo`) as our typecheck compiler. This leverages TS 7.0's native Go-based parser and checker, compiling 10x faster than legacy `tsc`.
*   **Parallel execution**: We support `--builders` for parallel monorepo checks. Keep `--singleThreaded` strictly reserved for resource-constrained CI environments.
*   **Strict-mode Enforcements**:
    *   `strict: true` is enabled in `tsconfig.json`.
    *   The use of `any` types is **strictly forbidden**. Every input parameter, function signature, and object shape must be explicitly typed.

### Runtime Schema Validations
*   **API Payloads**: All Elysia route input (`body`, `query`, `params`) and output response shapes must utilize TypeBox validators (`t.Object`) or **Zod** schema parses.
*   **Validation Rules**: Always use **Zod** (`z.object`) for server configuration environment loads, BetterAuth callback hooks, and client-side form validations (using `TanStack Form`).

### Code Quality Gates
Before proposing a commit, the following pre-commit commands must pass with **zero warnings/errors**:
1.  `bun run lint` (Oxlint scan)
2.  `bun run format:check` (Oxfmt validation)
3.  `bun run clean:check` (Fallow dead-code audit)
4.  `bun run typecheck` (TS 7.0 Go-based typecheck)


---

## 5. UI/UX & Styling Guidelines (Zen Forest Copper)

All frontend modifications must follow the styling rules outlined in [docs/DESIGN.md](docs/DESIGN.md) and respect the `craft-beautiful-frontend` directives.

### Theme Palette (Strict Earth-Tones)
*   **Background**: Slate Obsidian (`#0d0f11`)
*   **Surface Containers**: Rich Charcoal (`#14181c`)
*   **Dividers & Borders**: Dark Slate (`#222930`)
*   **Primary Highlight**: Forest Jade Green (`#4ca679`) (Views, growth, active synchronization)
*   **Secondary Highlight**: Warm Copper (`#d98d5b`) (Clones, stars, interaction warnings)
*   **Primary Text**: Soft White (`#e2e8f0`)
*   **Secondary Text**: Sage/Moss Gray (`#8a9a86`)
*   **Rule**: Never introduce generic AI colors (neon purples, glowing blues, hot pinks). Keep the interface technical, minimalist, and grounded.

### Spacing & Shapes
*   Enforce a strict **8pt Grid system** (`4px`, `8px`, `16px`, `24px`, `32px` spacing).
*   Border radius: `4px` for interactive inputs/buttons (sharp, technical feel) and `8px` for structural cards/chart panels.

### Icons & Glyphography
*   **Standard Glyphs**: Always use the **`lucide-react`** package for standard dashboard widgets, trend graphs, stars, and navigation. Enforce cohesive stroke weights: `strokeWidth={1.5}` or `strokeWidth={2}`.
*   **Brand Logotypes**: For third-party brand integrations (such as the GitHub logo, git branch icons, etc.), utilize native inline SVGs or specific **Nerd Font** CSS/Unicode glyphs (e.g. `nf-fa-github`) to maintain a clean terminal-emulator vibe.

---

## 6. Monorepo Dependency Policy

AI agents are forbidden from installing arbitrary NPM dependencies. Only the following core packages are approved in `package.json`:

*   **Backend**: `elysia`, `@better-auth/elysia`, `zod`, `evlog`
*   **Database**: `drizzle-orm`, `@libsql/client`
*   **Frontend**: `react` (v19), `@tanstack/react-router`, `@tanstack/react-query`, `@tanstack/react-form`, `@tanstack/react-virtual`, `@ark-ui/react`, `lucide-react`
*   **Tooling**: `oxlint`, `@oxc-project/oxfmt`, `fallow`

Any other dependency request requires a formal architecture review.

---

## 7. Revisit Triggers & Escalations

AI agents must immediately escalate and flag for ADR review if:
1.  SQLite daily metric syncs suffer from database locking latency exceeding 150ms.
2.  React 19 yields persistent typing incompatibilities with ArkUI or TanStack Router that cannot be bypassed with standard declarations.
3.  Evlog structured logs reveal user access tokens failing decryption or session verification timeouts.
