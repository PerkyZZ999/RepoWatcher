# ADR-004: BetterAuth for User Authentication and Sessions

## Status

Accepted

## Context

Users must securely log in and link their GitHub accounts to RepoWatcher. We need to obtain and store their GitHub `access_token` securely to fetch repo lists and daily traffic data, and we must maintain secure session validation across frontend-backend boundaries.

## Options Considered

### Option 1: Custom OAuth Flow and Session JWTs

- **Pros**: Zero dependencies, absolute control over every cookie, header, and route.
- **Cons**: High security risk, high development time, manually managing refresh tokens, token encryption, and database session cleanups.
- **Reversibility**: Hard.

### Option 2: BetterAuth with GitHub Provider (Chosen)

- **Pros**:
  - Highly secure, modern, framework-agnostic TypeScript authentication.
  - Native integration with ElysiaJS and React out of the box.
  - Pre-built Drizzle ORM adapter mapping perfectly to our Turso database.
  - Built-in session store, security policies, OAuth flow logic, and HTTP-only cookie support.
- **Cons**: Adds multiple tables to the database schema, requires specific setup steps.
- **Reversibility**: Hard (deeply couples auth endpoints and database structure).

### Option 3: Auth.ts (formerly NextAuth)

- **Pros**: Standard library, massive ecosystem.
- **Cons**: Poor integration with ElysiaJS and Bun runtimes, complex session validation outside Next.js contexts.
- **Reversibility**: Hard.

## Decision

We accept **Option 2: BetterAuth with GitHub Provider**.

BetterAuth provides a robust, developer-friendly, and highly secure authentication framework that saves dozens of hours of custom OAuth implementation. It maps directly to Drizzle schemas and manages cookie sessions natively, ensuring user security without compromising development speed.

## Consequences

- **Positive**:
  - Direct secure sessions using HTTP-only cookies.
  - Automated GitHub OAuth code-exchange flow.
  - Standardized user, account, and session tables mapped in our database.
- **Negative**: Adds 3-4 predefined tables to our schema, slightly increasing schema complexity.
- **Neutral**:
  - We will store the user's GitHub access token in the `account` database table (encrypted) for our background traffic sync worker.

## Revisit Date

2026-09-01 or upon project v1.0 release.

## Dependencies

- **Depends on**: ADR-001 (Backend Framework), ADR-003 (Database & ORM)
- **Blocks**: None
