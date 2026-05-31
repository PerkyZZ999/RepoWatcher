# RepoWatcher

RepoWatcher is a modern web application that enables developers and open-source maintainers to link their GitHub accounts and view detailed repository insights—including traffic, views, clones, referrers, and star growth—across all of their repositories in a single, beautiful dashboard, as well as in dedicated single-page views per repository.

## Problem Statement

Developers and open-source maintainers want to track the reach, growth, and audience of their repositories. However, GitHub only stores traffic data (views, clones, referrers, popular paths) for the **last 14 days**. Once that window passes, historical insights are lost forever. Additionally, viewing these metrics for multiple repositories requires navigating to the individual settings page of each repository one by one, which is highly time-consuming and tedious.

## Target Audience

Individual developers, open-source maintainers, and small software teams who manage multiple repositories on GitHub and need a centralized, long-term analytical view of their projects' engagement and popularity.

## Core Value Proposition

RepoWatcher connects securely to your GitHub account and aggregate all your repository insights into a single dashboard, automatically backing up traffic data daily to Turso so you retain a **lifetime history** of views, clones, referrers, and stars, visualized through gorgeous, high-performance charts.

## MVP Scope

The minimum viable version must include:

1. **GitHub OAuth & Authentication**: Secure user onboarding and authentication using [BetterAuth](https://better-auth.com) with the GitHub provider.
2. **Unified Insights Dashboard**: A single-page dashboard displaying aggregated stats across all repositories (total views, clones, referrer list, popular paths, and star counts) with search and filtering.
3. **Repository Detail Page**: A dedicated page for each repository showing interactive, long-term historical charts (views, clones, stars trend over time) powered by React 19, TailwindCSS v4, and ArkUI.
4. **Automated Background Sync Worker**: A Bun-powered background sync job that runs daily to query the GitHub Traffic API and persist daily views, clones, and referrers in a database.
5. **Observability & Health Check**: Beautiful structured server-side and client-side logging using [Evlog](https://www.evlog.dev).

### Explicitly out of scope for MVP:

- Advanced AI-powered repo analysis or issue/PR sentiment analysis.
- Multi-user teams or collaborative workspace permissions (individual accounts only for MVP).
- Automated sharing to Twitter/Mastodon/LinkedIn.
- Email digest newsletters (deferred to v1.1).

## Success Criteria

| #   | Criterion             | Target               | Measurement Method                                                        |
| --- | --------------------- | -------------------- | ------------------------------------------------------------------------- |
| 1   | Onboarding Speed      | < 30 seconds         | Time from hitting landing page to viewing OAuth-linked repos.             |
| 2   | High API Performance  | p95 < 150ms          | API endpoint response time monitored via Evlog.                           |
| 3   | Fast Client Load Time | LCP < 1.2s           | Client bundle loading and rendering measured in Chrome DevTools.          |
| 4   | No Data Loss          | 100% daily retention | Database verification that cron sync successfully records metrics daily.  |
| 5   | Clean Codebase        | 0 linter errors      | Code verified with Oxlint, formatted with Oxfmt, and audited with Fallow. |

## Constraints

See [CONSTRAINTS.md](docs/CONSTRAINTS.md) for full constraint documentation.

## Next Steps

1. Run `stack-probe` skill to research and validate technology choices.
2. Run `grill-with-docs` skill to lock in architectural decisions.
3. Run `spike-validation` skill to write throwaway code validating secure OAuth and GitHub Traffic API fetching.
