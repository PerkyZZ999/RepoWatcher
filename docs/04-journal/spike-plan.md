# Spike Plan: GitHub Traffic API & ElysiaJS Integration

## Riskiest Assumption

We assume that **ElysiaJS running on Bun can securely handle and parse incoming GitHub Traffic API payloads (views, clones, referrers) and insert them into a local Drizzle SQLite database without typing mismatches or HTTP proxy bottlenecks.**

## Spike Scope

- **Time-box**: 2 hours (2026-05-31T11:30:00 to 2026-05-31T13:30:00)
- **Branch**: `spike/github-traffic-api`
- **Pass Criterion**: A simple Elysia backend route can fetch mock/real GitHub traffic view and clone payloads using a dummy access token, parse the nested JSON arrays, and successfully upsert those records into a local SQLite database using Drizzle schemas in under 50ms.
- **Fail Criterion**: Payload schemas are incompatible, Drizzle schemas fail to handle SQLite conflict clauses (for daily upserts), or ElysiaJS route latency exceeds 150ms.

## Prototype Plan

1. Create a `spike/github-traffic-api` branch.
2. Initialize a minimal ElysiaJS instance.
3. Configure a Drizzle SQLite schema for `github_repo_traffic_daily` storing date, view_count, clone_count, and uniqueness constraints.
4. Write a mock function that simulates fetching GitHub's `https://api.github.com/repos/{owner}/{repo}/traffic/views` and `/clones` payload structure.
5. Create an Elysia route `/spike/sync` that triggers the fetch, parses the payload, and performs an upsert (insert or ignore/replace) to simulate daily persistence.
6. Verify database records are populated correctly.
7. Record results, write `docs/04-journal/spike-findings.md`, and delete the branch.
