# 👁️ RepoWatcher

RepoWatcher is a modern, high-performance, edge-native repository insights application designed to bypass GitHub's 14-day traffic retention limit. By securely linking your GitHub account, it persistently aggregates and archives daily view and clone data, rendering a highly technical, beautiful minimalist developer dashboard.

Built as a high-performance **Bun Monorepo**, RepoWatcher utilizes a 100% type-safe RPC treaty between a React 19 frontend and an ElysiaJS backend, backed by Drizzle ORM and Turso (libSQL)/SQLite, with secure forensic logging powered by Evlog.

---

## 🌲 Zen Forest Copper Aesthetic

RepoWatcher features a technical, minimalist terminal-inspired aesthetic centered around a balanced, grounded HSL palette:

- **Background**: Slate Obsidian (`#0d0f11`)
- **Containers**: Rich Charcoal (`#14181c`)
- **Dividers & Borders**: Dark Slate (`#222930`)
- **Primary Highlight**: Forest Jade Green (`#4ca679`) (Views, growth, synchronization)
- **Secondary Highlight**: Warm Copper (`#d98d5b`) (Clones, stars, interaction warnings)
- **Primary Text**: Soft White (`#e2e8f0`)
- **Secondary Text**: Sage/Moss Gray (`#8a9a86`)

---

## ⚡ Key Features

- **Lifetime Traffic History**: Automatically backups and aggregates your repository views, clones, stars, and growth data beyond the 14-day GitHub API restriction.
- **100% Type-Safe API**: End-to-end type safety leveraging Elysia **Eden Treaty**. The React client directly imports the Elysia route type signatures for compile-time validation.
- **Vibrant Interactive Telemetry**: Custom mathematical canvas line networks, interactive responsive charts, and fluid layout panels.
- **Better Auth Integrations**: Out-of-the-box secure OAuth onboarding using GitHub credentials, encrypted tokens, and active session guards.
- **QA Test Mode & Dev Shell**: Supports a zero-credentials offline QA sandbox mode with mock session interceptors and high-fidelity simulated traffic generators.
- **Forensic Audit Trails**: Rigorous telemetry compliant with compliance standards using `evlog` structured wide-event JSONL logs.

---

## 🛠️ Technology Stack

| Layer                  | Technology                                                                                                                                                                                                                                |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Runtime & Monorepo** | [Bun](https://bun.sh/) (v1.3+ workspaces)                                                                                                                                                                                                 |
| **Frontend**           | [React 19](https://react.dev/), [Vite](https://vite.dev/), [Tailwind CSS v4](https://tailwindcss.com/), [Ark UI](https://ark-ui.com/), [TanStack Router](https://tanstack.com/router), [TanStack Form & Query](https://tanstack.com/)     |
| **Backend**            | [ElysiaJS](https://elysiajs.com/), [TypeBox](https://github.com/sinclairzx81/typebox), [Better Auth](https://better-auth.com/)                                                                                                            |
| **Database**           | [Drizzle ORM](https://orm.drizzle.team/), [Turso](https://turso.tech/) (libSQL) / local SQLite                                                                                                                                            |
| **Observability**      | [Evlog](https://www.evlog.dev/) (Wide-events telemetry, secure file system drains, redact filters)                                                                                                                                        |
| **Code Quality**       | [Oxlint](https://oxc.rs/docs/guide/usage/linter.html), [Oxfmt](https://oxc.rs/docs/guide/usage/formatter.html), [Fallow](https://github.com/carlmjohnson/fallow), [tsgo check](https://typescript.org/) (TypeScript 7.0 parallel checker) |

---

## 🚀 Getting Started

### 1. Installation

Install project dependencies at the monorepo root:

```bash
bun install
```

### 2. Configuration Setup

Create your local environment files. Copy the development template:

```bash
cp .env.development .env
```

Ensure you fill in your credentials (`GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET`, and `BETTER_AUTH_SECRET`) in your local configuration.

### 3. Database Migration

Initialize and apply Drizzle SQL schema migrations to your local SQLite database:

```bash
# Generate schema SQL
bun --filter db db:generate

# Apply migrations to your local database
bun --filter db db:migrate
```

### 4. Running the Development Server

RepoWatcher includes a declassified startup shell script `start.sh` supporting targeted modes:

```bash
# Run with local development configurations (.env.development -> .env)
./start.sh --dev

# Run with local production configurations (.env.production -> .env)
./start.sh --prod

# Run offline in simulated QA Test Mode (No GitHub OAuth or DB credentials required)
./start.sh --qa
```

The app will start concurrently:

- **Vite Web Client**: http://localhost:5173
- **Elysia API Server**: http://localhost:3000

---

## 🛡️ Telemetry & Security Audits

RepoWatcher uses a robust structured event log strategy under `.evlog/` using secure file system drains.

It tracks forensic activities—actions, stable actors (`user.id`), targets, and outcomes (`success` / `failure` / `denied`)—for sensitive mutating operations and auth checks:

- **Manual Repository Synchronization**: `/api/sync` (`repo.sync`)
- **Admin Batch Runner**: `/api/admin/sync-all` (`admin.syncAll`)
- **Access Authorization Denials**: Automated `log.audit.deny` execution on session authentication check failures and repository ownership violations.

Local structured telemetry log outputs are securely configured in `.gitignore` to prevent any data exposure in version control.

---

## 💅 Development & Code Quality Gates

We enforce strict pre-commit quality gates. Verify your changes before proposing commits:

```bash
# Execute unit & integration test suites
bun test

# Go-based TypeScript 7.0 compilation check
bun run typecheck

# Oxlint static analysis scan
bun run lint

# Oxfmt style check
bun run format:check

# Oxfmt auto-format execution
bun run format

# Fallow dead-code and unused export scan
bun run clean:check
```

---

## 📝 Authors & Contributors

- **PerkyZZ999** (Lead Engineer)
- **AI Coding Assistant** (Pair Programmer)

---

## 📄 License

This project is licensed under the **MIT License** - see the [LICENSE](LICENSE) file for details.
