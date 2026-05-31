# Risk Registry

This document catalogues risks identified at project inception, including their severity scores, mitigations, and escalation triggers.

---

## Severity Matrix

`Severity = Likelihood (1-5) × Impact (1-5)` (Max Score: 25)

| Risk                                           | Likelihood | Impact | Score  | Mitigation Strategy                                                                                                                                                     | Review Trigger                                                                                                      |
| ---------------------------------------------- | ---------- | ------ | ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| **GitHub API Rate Limits**                     | 4          | 4      | **16** | Implement a background queue worker that processes user syncing chronologically, staggering queries. Batch requests and utilize aggressive database caching.            | If background worker logs rate limit (403 Forbidden) errors on more than 3 consecutive syncs.                       |
| **ArkUI Custom Design Overhead**               | 3          | 3      | **9**  | Establish a strict core component token list in `index.css` before composing UI elements. Build reusable custom UI layouts for buttons, textfields, and tables.         | If Phase 2.4 (Unified Dashboard) styling takes longer than 2 full development sessions.                             |
| **React 19 Peer Dependency Conflicts**         | 3          | 3      | **9**  | Use native HTML interfaces where possible and headless ArkUI components (which are lightweight and framework-compliant). Override npm peer checks if validated as safe. | If a core library throws compiler warnings that prevent build compilation.                                          |
| **SQLite Concurrent Write Contention**         | 2          | 4      | **8**  | Utilize Turso's libSQL write caching or Bun's native transactions for batch writes, minimizing locking windows.                                                         | If database transactions routinely exceed 150ms during background sync tasks.                                       |
| **BetterAuth Monorepo Integration Complexity** | 2          | 3      | **6**  | Implement a dedicated BetterAuth configuration module shared via monorepo workspace dependencies to prevent API-Client mismatches.                                      | If cookie validation fails across development port boundaries (`http://localhost:3000` to `http://localhost:4000`). |

---

## Action Plan for High Severity Risks (Score >= 12)

### 1. GitHub API Rate Limits (Score: 16)

- **Design Rule**: Never perform GitHub views/clones Traffic API queries on-the-fly when a user loads their dashboard.
- **Worker Queuing**: Background sync job processes repositories sequentially (using single-threaded execution or throttling timers, e.g. 500ms between calls).
- **Caching**: Dashboard UI loads aggregated analytical stats solely from the local Turso database (retrieval speed <10ms).
