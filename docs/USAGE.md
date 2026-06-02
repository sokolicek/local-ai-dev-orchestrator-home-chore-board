# Usage

This repository has two main purposes:

- a local Codex-oriented development workflow,
- a complete example app called Home Chore Board.

## Use The Codex Workflow

Before making larger changes, read:

```text
AGENTS.md
docs/spec.md
docs/architecture.md
docs/tasks.md
docs/test-plan.md
```

The standard development cycle:

1. Spec Writer clarifies the requirement.
2. Critic identifies ambiguity, risk, and unnecessary complexity.
3. Architect updates architecture only when needed and approved.
4. Planner splits work into small tasks.
5. Test Designer defines validation.
6. Coder implements one small slice.
7. Reviewer checks correctness, regressions, security, and test gaps.
8. Fixer resolves findings.
9. Final Verifier runs validation.
10. Human Approval Gate accepts or requests more work.

Codex should follow `AGENTS.md`: plan first, work in small iterations, avoid secrets, avoid Kubernetes, avoid destructive actions without approval, and validate changes before final acceptance.

## Main App Commands

In `my-first-app`:

```powershell
make up
make down
make logs
make migrate
make seed
make lint
make test
make smoke
make audit
make ci-local
make reset-db
```

Command purpose:

- `make up` starts app and PostgreSQL.
- `make down` stops containers.
- `make logs` follows logs.
- `make migrate` applies Prisma migrations.
- `make seed` inserts idempotent demo data.
- `make lint` validates TypeScript.
- `make test` runs API tests.
- `make smoke` verifies the live health endpoint.
- `make audit` runs npm audit.
- `make ci-local` runs the local CI workflow.
- `make reset-db` resets local database state.

## Use Home Chore Board

Open:

```text
http://localhost:3000
```

Available workflows:

- create, rename, and delete lists,
- create, edit, complete, reopen, and delete tasks,
- set task priority and due date,
- choose recurrence: none, daily, weekly, monthly,
- complete recurring tasks to create the next occurrence,
- skip recurring tasks to the next due date,
- use dashboard charts,
- use Tasker search and filters,
- add reminders,
- rotate daily ideas,
- maintain short news and weather notes,
- change theme, font, and language settings.

## Work With The Database

PostgreSQL runs as the Docker Compose service `db`.

Data is stored in a named Docker volume, not in the repository.

Schema:

```text
my-first-app/prisma/schema.prisma
```

Migrations:

```text
my-first-app/prisma/migrations
```

## Create A New Project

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

## Before Publishing Changes

Run:

```powershell
.\scripts\prepare-publication.ps1
cd .\my-first-app
make ci-local
```

Recommended optional checks:

```powershell
gitleaks detect --source .
trivy fs .
pre-commit run --all-files
```

## Security Rules

- Never commit `.env`.
- Use `.env.example` for safe documented values.
- Do not commit real tokens, passwords, API keys, private keys, or database dumps.
- Reset the database only intentionally.
- Justify new dependencies before adding them.
