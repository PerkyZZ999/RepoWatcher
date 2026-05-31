# Project Constraints

This document defines the technical, resource, and quality constraints for the RepoWatcher project. These constraints govern design decisions and development scope.

---

## Technical Constraints

| Constraint              | Value                                 | Reversibility                                                                                                          | Rationale                                                                                         |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| **Runtime Environment** | Bun                                   | Medium — can migrate to Node.js but we lose Bun's native HTTP speed and tooling                                        | ElysiaJS and Bun workspaces are highly optimized for Bun.                                         |
| **Language Compiler**   | TypeScript 7.0 (Beta)                 | Hard — native `tsgo` speed is load-bearing                                                                             | Using `@typescript/native-preview` for 10x faster parallel compilation in workspaces.             |
| **Backend Framework**   | ElysiaJS                              | Hard — backend routing and Eden Treaty depend on Elysia                                                                | Native speed, excellent TypeScript performance, and automatic Eden Treaty type propagation.       |
| **Frontend Framework**  | React 19                              | Medium — components can be refactored, but hooks are deeply integrated                                                 | Need stable concurrent features, server function handling, and advanced hook support.             |
| **Routing & State**     | TanStack Router, Query, Form, Virtual | Medium — standard router and query libraries can be swapped but requires deep refactoring                              | Best-in-class type-safe routing, query caching, form validation, and virtualization.              |
| **Database**            | Turso (libSQL/SQLite)                 | Medium — SQLite queries are highly portable, but Turso's distributed edge setup is specific                            | Serverless SQL at the edge, perfect for fast response times and lightweight storage.              |
| **Authentication**      | BetterAuth (GitHub Provider)          | Hard — OAuth logic, session storage, and database adapter depend on BetterAuth                                         | Native support for React, Elysia, and Turso, reducing custom OAuth boilerplates.                  |
| **Styling**             | TailwindCSS v4 + ArkUI                | Medium — can migrate to CSS Modules or vanilla CSS, but requires restyling                                             | TailwindCSS v4 has ultra-fast Rust-based build step, combined with ArkUI's clean headless UI.     |
| **Logging**             | Evlog                                 | Easy — can replace with Pino or console.log                                                                            | High-performance structured logging required for observability.                                   |
| **Tooling**             | Oxlint, Oxfmt, Fallow                 | Easy — can fall back to ESLint/Prettier                                                                                | Fast Rust-based linting and dead-code detection are crucial for maintaining zero technical debt.  |
| **Data Validation**     | Zod                                   | Medium — Zod is deeply integrated into BetterAuth and our schema validation, but can be replaced by TypeBox or Valibot | Required for strict runtime schema checks on client inputs, server configs, and BetterAuth hooks. |

---

## Resource Constraints

| Constraint    | Value                                  | Impact on Scope                                                                           |
| ------------- | -------------------------------------- | ----------------------------------------------------------------------------------------- |
| **Timeline**  | Greenfield MVP development             | Must focus strictly on core views/clones sync, single repo charts, and secure OAuth.      |
| **Team Size** | 1 Developer (Pair-Programming with AI) | Code must be highly structured, modular, and self-documenting to allow rapid development. |
| **Budget**    | $0 (Strictly Free Tiers)               | Turso Free Tier (8GB), GitHub Free OAuth App, and local developer host (Bun).             |

---

## Quality Constraints

| Constraint            | Target                                         | Measurement                                                                                         |
| --------------------- | ---------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| **Server Response**   | p95 < 150ms                                    | Monitored using Evlog structured logs on Elysia route end-times.                                    |
| **Aesthetic Quality** | Premium, modern custom theme                   | Handcrafted custom CSS, dark-mode first palette, custom smooth transitions, zero unstyled elements. |
| **Code Completeness** | Zero dead code & full types                    | Validated via `fallow` and TypeScript static compilation checks.                                    |
| **Accessibility**     | WCAG 2.1 AA                                    | Verified with browser audits (Chrome DevTools MCP / a11y-debugging).                                |
| **Security**          | Zero exposed tokens, secure session management | Storing encrypted GitHub access tokens, secured HTTP-only cookie sessions via BetterAuth.           |

---

## Hard Constraints (Non-Negotiable)

1. **GitHub 14-Day Retention Bypass**: We must persist daily views and clones in Turso. Simply querying the GitHub API on-the-fly is not acceptable because historical data older than 14 days will be lost.
2. **Absolute Secret Safety**: No GitHub Client Secret, user access token, or database credential may ever be exposed to the client side or logged in plaintext.
3. **End-to-End Type Safety**: Frontend-backend communication must utilize type sharing (Elysia Eden Treaty) to prevent mismatched API payloads.

---

## Soft Constraints (Preferred but Reversible)

1. **Database ORM**: We prefer Drizzle ORM for its lightweight, SQL-like type safety with Turso. However, we can switch to Prisma if needed.
2. **TanStack DB / Pacer / Table**: We will start with standard TanStack Query + Router. We will evaluate if TanStack Table is needed for repo lists or if simple React components are sufficient. We will defer TanStack DB/Pacer unless specifically required.
3. **Local Tooling Integration**: We prefer Oxlint for speed, but if specific JSX or ArkUI lint rules fail, we can augment with temporary ESLint rules.

---

## Constraint Change Log

| Date       | Constraint Changed | Reason                                 | Approved By           |
| ---------- | ------------------ | -------------------------------------- | --------------------- |
| 2026-05-31 | Initial Baseline   | Creation of RepoWatcher inception plan | charles / Antigravity |
