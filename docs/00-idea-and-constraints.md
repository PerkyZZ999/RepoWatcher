# RepoWatcher: Idea and Constraints Snapshot

This document acts as a static snapshot of the project idea, constraints, and success criteria as of project inception (2026-05-31).

---

## 1. Project Idea & MVP Scope

_(Copied from README.md)_

### Problem Statement

Developers and open-source maintainers want to track the reach, growth, and audience of their repositories. However, GitHub only stores traffic data (views, clones, referrers, popular paths) for the **last 14 days**. Once that window passes, historical insights are lost forever. Additionally, viewing these metrics for multiple repositories requires navigating to the individual settings page of each repository one by one, which is highly time-consuming and tedious.

### Core Value Proposition

RepoWatcher connects securely to your GitHub account and aggregates all your repository insights into a single dashboard, automatically backing up traffic data daily to Turso so you retain a **lifetime history** of views, clones, referrers, and stars, visualized through gorgeous, high-performance charts.

### MVP Scope

1. **GitHub OAuth & Authentication**: Secure user onboarding and authentication using BetterAuth with the GitHub provider.
2. **Unified Insights Dashboard**: A single-page dashboard displaying aggregated stats across all repositories (total views, clones, referrer list, popular paths, and star counts) with search and filtering.
3. **Repository Detail Page**: A dedicated page for each repository showing interactive, long-term historical charts (views, clones, stars trend over time) powered by React 19, TailwindCSS v4, and ArkUI.
4. **Automated Background Sync Worker**: A Bun-powered background sync job that runs daily to query the GitHub Traffic API and persist daily views, clones, and referrers in a database.
5. **Observability & Health Check**: Beautiful structured server-side and client-side logging using Evlog.

---

## 2. Measurable Success Criteria

| #   | Criterion             | Target               | Measurement Method                                                        |
| --- | --------------------- | -------------------- | ------------------------------------------------------------------------- |
| 1   | Onboarding Speed      | < 30 seconds         | Time from hitting landing page to viewing OAuth-linked repos.             |
| 2   | High API Performance  | p95 < 150ms          | API endpoint response time monitored via Evlog.                           |
| 3   | Fast Client Load Time | LCP < 1.2s           | Client bundle loading and rendering measured in Chrome DevTools.          |
| 4   | No Data Loss          | 100% daily retention | Database verification that cron sync successfully records metrics daily.  |
| 5   | Clean Codebase        | 0 linter errors      | Code verified with Oxlint, formatted with Oxfmt, and audited with Fallow. |

---

## 3. Project Constraints

_(Copied from docs/CONSTRAINTS.md)_

### Technical Constraints

- **Runtime Environment**: Bun (native runtime, native workspaces)
- **Backend Framework**: ElysiaJS
- **Frontend Framework**: React 19
- **Routing & State**: TanStack Router, Query, Form, Virtual
- **Database**: Turso (libSQL/SQLite)
- **Authentication**: BetterAuth (GitHub Provider)
- **Styling**: TailwindCSS v4 + ArkUI
- **Logging**: Evlog
- **Tooling**: Oxlint, Oxfmt, Fallow

### Hard Constraints (Non-Negotiable)

1. **GitHub 14-Day Retention Bypass**: We must persist daily views and clones in Turso. Simply querying the GitHub API on-the-fly is not acceptable because historical data older than 14 days will be lost.
2. **Absolute Secret Safety**: No GitHub Client Secret, user access token, or database credential may ever be exposed to the client side or logged in plaintext.
3. **End-to-End Type Safety**: Frontend-backend communication must utilize type sharing (Elysia Eden Treaty) to prevent mismatched API payloads.
