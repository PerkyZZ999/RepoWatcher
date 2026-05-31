# Decision Dependency Graph

This document details the dependencies, constraints, and relationships between the architecture decisions made for RepoWatcher.

## Graph Format

Each decision is represented as a node. Directed edges represent the flow of constraints and dependencies.

```
[ADR-001: Backend & Runtime (Bun + ElysiaJS)]
  ├─ Forces → [ADR-002: Frontend & Routing (React 19 + TanStack)]
  ├─ Forces → [ADR-003: Database & ORM (Turso + Drizzle)]
  └─ Blocks → [ADR-004: Authentication (BetterAuth)]

[ADR-002: Frontend & Routing (React 19 + TanStack)]
  ├─ Depends on → [ADR-001: Backend & Runtime]
  ├─ Forces → [ADR-005: Styling System (TailwindCSS v4 + ArkUI)]
  └─ Blocks → [ADR-006: Tooling & Quality (Oxlint + Fallow)]

[ADR-003: Database & ORM (Turso + Drizzle)]
  ├─ Depends on → [ADR-001: Backend & Runtime]
  └─ Forces → [ADR-004: Authentication (BetterAuth)]

[ADR-004: Authentication (BetterAuth)]
  ├─ Depends on → [ADR-001: Backend & Runtime]
  ├─ Depends on → [ADR-003: Database & ORM]
  └─ Standalone

[ADR-005: Styling System (TailwindCSS v4 + ArkUI)]
  ├─ Depends on → [ADR-002: Frontend & Routing]
  └─ Standalone

[ADR-006: Tooling & Quality (Oxlint + Fallow)]
  ├─ Depends on → [ADR-002: Frontend & Routing]
  └─ Standalone
```

---

## Load-Bearing vs. Reversible Decisions

### Load-Bearing (Hard to Reverse)

| ADR         | Decision                       | Reversal Cost                                                                                                                                                                                |
| ----------- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ADR-001** | Bun Runtime + ElysiaJS Backend | **High** — Requires completely rewriting backend routes, background workers, and Eden Treaty type-sharing structures.                                                                        |
| **ADR-003** | Turso Database + Drizzle ORM   | **Medium-High** — SQLite dialect queries and Drizzle schemas are highly coupled. Migrating to PostgreSQL requires swapping schemas, setting up server infrastructure, and transferring data. |
| **ADR-004** | BetterAuth                     | **High** — Deeply integrated into the database schema, Elysia API session middleware, and React frontend login/profile components.                                                           |

### Reversible (Can Pivot Without Major Pain)

| ADR         | Decision                            | Reversal Cost                                                                                                                                                                         |
| ----------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **ADR-002** | TanStack Suite (Form/Virtual/Table) | **Medium** — Routing (TanStack Router) is hard to reverse, but state management (TanStack Query) and visual helpers (Table/Virtual) can be swapped out individually.                  |
| **ADR-005** | TailwindCSS v4 + ArkUI              | **Medium** — Styled at the component boundary. Swapping ArkUI for another headless library (like Radix UI) or Shadcn requires restructuring JSX markup but doesn't affect data logic. |
| **ADR-006** | Oxlint, Oxfmt & Fallow              | **Low** — Swapping out linting/formatting tools simply requires changing configuration files and script commands, leaving codebase logic completely untouched.                        |

---

## Critical Path

The chronological sequence of decisions:

1. **Runtime & Backend foundation**: `ADR-001` (Bun + ElysiaJS)
2. **Persistence setup**: `ADR-003` (Turso + Drizzle ORM)
3. **Core capabilities integration**: `ADR-004` (BetterAuth) and `ADR-002` (React 19 + TanStack Suite)
4. **Visuals and quality tooling**: `ADR-005` (TailwindCSS v4 + ArkUI) and `ADR-006` (Oxlint + Fallow)
