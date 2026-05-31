# Changelog

All notable decision milestones and project state changes.

## [decisions-locked-v1] — 2026-05-31

### Decisions Locked

| ADR             | Decision                                                           | Reversibility | Revisit Date |
| --------------- | ------------------------------------------------------------------ | ------------- | ------------ |
| **ADR-001**     | Bun Runtime & ElysiaJS Backend Framework                           | Hard          | 2026-09-01   |
| \***\*ADR-002** | React 19 and the TanStack Ecosystem (Router, Query, Form, Virtual) | Hard          | 2026-09-01   |
| **ADR-003**     | Turso Database (libSQL) + Drizzle ORM                              | Medium-Hard   | 2026-09-01   |
| **ADR-004**     | BetterAuth for User Authentication and Sessions                    | Hard          | 2026-09-01   |
| **ADR-005**     | Styling System using TailwindCSS v4.3 and ArkUI                    | Medium        | 2026-09-01   |
| **ADR-006**     | Observability, Linter, and Code Quality (Evlog, Oxlint, Fallow)    | Easy          | 2026-09-01   |

### Constraints at Lock

| Constraint        | Status    | Notes                                                                                            |
| ----------------- | --------- | ------------------------------------------------------------------------------------------------ |
| Runtime           | Satisfied | Monorepo structured via Bun workspaces.                                                          |
| Language Compiler | Satisfied | TypeScript 7.0 (Beta) with `@typescript/native-preview` (`tsgo`) for 10x faster parallel checks. |
| Database          | Satisfied | Turso Database (libSQL) with Drizzle ORM chosen for zero cost and global edge latency.           |
| Authentication    | Satisfied | BetterAuth (GitHub Provider) chosen for pre-built secure OAuth cookie session management.        |
| Code Quality      | Satisfied | Oxlint, Oxfmt, and Fallow configured for ultra-fast static analysis.                             |
| Observability     | Satisfied | Evlog selected for structured NDJSON performance logging.                                        |
| Data Validation   | Satisfied | Zod integrated for strict runtime type-checking and schema validations.                          |

### Validated Assumptions

| Assumption                                                                         | Spike Branch               | Result                                                          |
| ---------------------------------------------------------------------------------- | -------------------------- | --------------------------------------------------------------- |
| Daily traffic metric syncing works in SQLite without wiping out alternate metrics. | `spike/github-traffic-api` | **Pass** (Fixed overwrite bug using conditional SQLite upserts) |

### Success Criteria Baseline

| Criterion             | Target               | Current Status |
| --------------------- | -------------------- | -------------- |
| Onboarding Speed      | < 30 seconds         | Not started    |
| High API Performance  | p95 < 150ms          | Not started    |
| Fast Client Load Time | LCP < 1.2s           | Not started    |
| No Data Loss          | 100% daily retention | Not started    |
| Clean Codebase        | 0 linter errors      | Not started    |

### Known Risks at Lock

1. **GitHub API Rate Limits**: Aggressive fetching of views/clones daily entries might exhaust GitHub's 5,000/hr rate limit if one user has hundreds of repos or if our user-base scales. We will design background queues to stagger fetches.
2. **ArkUI Design Burden**: Since ArkUI is completely headless, every interactive element's style and state styles (hover/focus) must be written manually, increasing initial UI styling overhead.
3. **React 19 Ecosystem Warnings**: Some sub-packages might show minor peer-dependency warnings due to React 19's relative newness.

### Next Milestone

Development begins! We will run the `agent-bootstrap` skill to generate `AGENTS.md` and detailed checklist schedules, preparing for execution in Phase 7 (`build-with-checklist`).
