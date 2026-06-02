# Local AI Development Orchestrator

[![Status](https://img.shields.io/badge/status-stable%20local%20template-2ea44f)](#project-status)
[![Runtime](https://img.shields.io/badge/runtime-Docker%20Compose-2496ed)](#quick-start)
[![Database](https://img.shields.io/badge/database-PostgreSQL-4169e1)](#example-app-home-chore-board)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

Local AI Development Orchestrator is a small, local-first template for one-person AI-assisted software development. It is designed for a single PC, Docker Compose, PostgreSQL-backed apps, repeatable Makefile commands, and a Codex-friendly workflow that keeps planning, implementation, review, and validation explicit.

The repository also includes a finished example application: **Home Chore Board**, a local household dashboard for tasks, reminders, daily ideas, settings, and recurring chores.

## Project Status

This project is in **public backup / stable local template** phase.

It is usable for:

- local web app development,
- local PostgreSQL app development,
- Codex-assisted development sessions,
- starting new projects from templates,
- learning a disciplined AI coding workflow,
- continuing work later from a public GitHub backup.

It is not a production SaaS platform and does not aim to be enterprise infrastructure.

## What This Repository Contains

```text
.
|-- AGENTS.md                  # Codex workflow rules and role definitions
|-- docs/                      # workflow, install, usage, publication docs
|-- scripts/                   # helper scripts for checks, packaging, publishing
|-- templates/
|   |-- web-app/               # frontend-only starter template
|   `-- web-postgres-app/      # web + PostgreSQL starter template
`-- my-first-app/              # complete example app: Home Chore Board
```

## System Overview

```mermaid
flowchart LR
  Human["Human approval gate"] --> Codex["Codex as main coding agent"]
  Codex --> Agents["Sequential workflow roles"]
  Agents --> Docs["Spec, architecture, tasks, test plan"]
  Agents --> Code["Implementation slices"]
  Code --> Compose["Docker Compose"]
  Compose --> App["Fastify web app"]
  Compose --> DB["PostgreSQL volume"]
  Code --> Checks["make lint / test / smoke / audit / ci-local"]
  Checks --> Human
```

## Codex Workflow

The "agents" in this project are **roles**, not separate AI tools. Codex plays them sequentially.

```mermaid
flowchart TD
  O["Orchestrator"] --> S["Spec Writer"]
  S --> C["Critic"]
  C --> A["Architect"]
  A --> P["Planner"]
  P --> T["Test Designer"]
  T --> E["Environment / Platform Designer"]
  E --> D["Coder"]
  D --> R["Reviewer"]
  R --> F["Fixer"]
  F --> V["Final Verifier"]
  V --> H["Human Approval Gate"]
  H --> O
```

Core rules:

- plan first,
- make small scoped changes,
- document decisions,
- prefer Docker Compose and Makefile commands,
- run validation after changes,
- require human approval for architecture, dependencies, schema changes, destructive actions, and final acceptance.

See [AGENTS.md](AGENTS.md) and [docs/workflow.md](docs/workflow.md).

## Example App: Home Chore Board

Home Chore Board is a local web app in [my-first-app](my-first-app). It demonstrates the workflow and the local platform.

Implemented:

- list and task management,
- task priority and due dates,
- recurring tasks: none, daily, weekly, monthly,
- automatic next recurring task creation after completion,
- skip recurring task to the next due date,
- reminders stored in PostgreSQL,
- browser notification request and local alarm behavior,
- daily ideas,
- short local news notes,
- local weather notes,
- theme, font, and language settings,
- dashboard charts,
- Tasker search and filters,
- Prisma migrations,
- Vitest API tests,
- npm audit target,
- Docker Compose app + PostgreSQL services.

Architecture:

```mermaid
flowchart LR
  Browser["Browser UI"] --> Fastify["Fastify API + static files"]
  Fastify --> Prisma["Prisma Client"]
  Prisma --> Postgres["PostgreSQL"]
  Postgres --> Volume["Persistent Docker volume"]
  Make["Makefile"] --> Compose["Docker Compose"]
  Compose --> Fastify
  Compose --> Postgres
```

## What Works Now

| Area | Status |
| --- | --- |
| Docker Compose local runtime | Working |
| PostgreSQL persistence | Working |
| Makefile command interface | Working |
| Prisma migrations | Working |
| Home Chore Board UI | Working |
| Task CRUD | Working |
| Recurring task completion | Working |
| Recurring task skip | Working |
| Dashboard settings persistence | Working |
| Reminders | Working while app/page is available |
| API tests | Working |
| Local CI command | Working |
| Public GitHub backup | Working |

## Not Yet Implemented

These are intentionally out of scope for the current phase:

- production authentication,
- multi-user authorization,
- production deployment hardening,
- Kubernetes or Terraform,
- live weather provider integration,
- live news/RSS integration,
- mobile push notifications,
- calendar sync,
- Playwright browser test dependency,
- polished modal-based task editor.

## Roadmap

```mermaid
timeline
  title Roadmap
  section Completed
    Local orchestrator template : AGENTS.md, docs, scripts
    Docker Compose runtime : app and PostgreSQL
    Example app : Home Chore Board
    Recurring tasks : complete and skip flows
    Public backup : GitHub repository
  section Next
    Better task editor : replace prompt dialogs with inline/modal forms
    Export/import : JSON backup for local data
    UI smoke tests : optional Playwright-based validation
  section Later
    Weather integration : optional provider and API key flow
    News/RSS integration : local feed reader
    Calendar integration : optional ICS export or sync
```

## Quick Start

Prerequisites:

- Docker Desktop,
- Docker Compose,
- Make,
- PowerShell.

Run the example app:

```powershell
cd my-first-app
copy .env.example .env
make up
make migrate
make seed
```

Open:

```text
http://localhost:3000
```

Validate:

```powershell
make lint
make test
make smoke
make audit
make ci-local
```

## Create A New Project From A Template

From the repository root:

```powershell
.\scripts\new-project.ps1 -Template web-app -Name my-web-app
.\scripts\new-project.ps1 -Template web-postgres-app -Name my-db-app
```

Then:

```powershell
cd .\my-db-app
copy .env.example .env
make up
make migrate
make smoke
```

## Documentation

- [Installation](docs/INSTALL.md)
- [Usage](docs/USAGE.md)
- [Workflow](docs/workflow.md)
- [Review checklist](docs/review-checklist.md)
- [GitHub publication guide](docs/PUBLICATION-GITHUB.md)
- [Publication checklist](docs/PUBLICATION-CHECKLIST.md)
- [Project closeout](docs/PROJECT-CLOSEOUT.md)
- [Example app docs](my-first-app/docs)

## Publication And Backup

This repository is prepared for public GitHub backup.

Recommended repository:

```text
local-ai-dev-orchestrator-home-chore-board
```

Publication checks:

```powershell
.\scripts\prepare-publication.ps1
cd .\my-first-app
make ci-local
```

Automated GitHub publishing:

```powershell
gh auth login
.\scripts\publish-github.ps1
```

## Release Package

Create a ZIP package:

```powershell
.\scripts\package-release.ps1
```

The archive is written to `dist/`.

## Security Notes

- Do not commit `.env`.
- Do not commit real tokens, API keys, passwords, private keys, or database dumps.
- Use `.env.example` for safe documented defaults.
- Run `make audit` in the app project.
- Optionally run `gitleaks detect --source .` and `trivy fs .`.

## License

MIT. See [LICENSE](LICENSE).
