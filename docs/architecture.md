# Architecture

## System Overview

This repository is a template for local AI-assisted development. It is intentionally small:

- Docker Compose starts local services.
- `make` provides the developer command surface.
- Documentation files describe specification, architecture, tasks, tests, review, and workflow.
- Scripts wrap common commands for Windows-friendly usage.
- Templates provide starter projects for web apps and web + PostgreSQL apps.

## Service Model

The default service model contains:

- `app`: application runtime with mounted source code for hot reload.
- `db`: PostgreSQL database with persistent named volume.
- `adminer`: optional database UI enabled through Compose profile `tools`.

The app service must not contain database state. The database service must not contain application source.

## Compose Profiles

- Default profile: app + db.
- `tools` profile: optional local tools such as Adminer.

Example:

```sh
docker compose --profile tools up
```

## Ports

Default local ports:

- App: `3000`
- PostgreSQL: `5432`
- Adminer: `8080`

These are configurable through `.env`.

## Data Persistence

PostgreSQL uses a named Docker volume:

```text
postgres_data
```

Resetting the database is a destructive action and should require human approval.

## Source Mounting

The app source directory is mounted into the app container for hot reload:

```text
./app:/workspace/app
```

Template projects may adjust the source path, but the principle stays the same.

## Local Command Layer

`Makefile` is the stable interface for humans and Codex.

The underlying implementation may call Docker Compose, PowerShell scripts, npm commands, or scanner tools, but Codex should prefer `make` commands when validating work.

## CI Model

GitHub Actions runs:

- checkout,
- environment checks,
- lint,
- tests,
- smoke checks,
- secrets scan,
- security/static analysis.

`act` is used to run the same workflow locally when practical.

## Dependency Decisions

Default dependencies and rationale:

- Docker Compose: simple local orchestration without Kubernetes.
- PostgreSQL: widely used default relational database.
- Adminer: optional lightweight DB admin UI.
- Make: consistent command interface.
- pre-commit: catches common issues before commit.
- gitleaks: basic secrets detection.
- Trivy or Semgrep: basic security/static scanning.
- act: local GitHub Actions runner.

New dependencies must be documented with an ADR.

## Risk Areas

- Windows differences in Make, shell quoting, and Docker networking.
- `act` can differ from GitHub-hosted runners.
- Security scans are basic and do not replace production review.
- Framework-specific migrations need project-level implementation.

## Architecture Decision Records

Use `docs/decisions/ADR-0001-template.md` for decisions that affect:

- framework choice,
- database tooling,
- security posture,
- service boundaries,
- local workflow contracts.
