# Project Specification

## Purpose

Provide a reproducible local development environment template for one-person AI-assisted application development on a single PC.

The template supports:

- web applications,
- web applications with PostgreSQL,
- local Docker Compose orchestration,
- consistent `make` commands,
- documented Codex workflow roles,
- local validation and basic security checks.

## Users

- Primary user: one developer working locally with Codex as the main AI coding agent.
- Secondary user: future Codex sessions that need clear project rules and context.

## Goals

- Make local project setup repeatable.
- Keep app and database services separate.
- Support hot reload through mounted source code.
- Keep PostgreSQL data persistent through Docker volumes.
- Provide one command surface through `make`.
- Document the full workflow from specification to review.
- Include basic local CI, smoke testing, secrets scanning, and static/security checks.

## Non-Goals

- No Kubernetes.
- No enterprise platform tooling.
- No multi-machine orchestration.
- No production deployment system.
- No complex service mesh, message bus, or remote secret manager.

## Functional Requirements

- A developer can start the local environment with `make up`.
- A developer can stop it with `make down`.
- Logs are available through `make logs`.
- Linting is available through `make lint`.
- Tests are available through `make test`.
- Smoke checks are available through `make smoke`.
- Migrations are available through `make migrate`.
- Database reset is available through `make reset-db`.
- Local CI is available through `make ci-local`.
- Pre-commit hooks can run before commit.
- GitHub Actions can be run locally with `act`.

## Environment Requirements

- Docker Desktop or compatible Docker Engine.
- Docker Compose v2.
- Make.
- PowerShell 7 or Windows PowerShell.
- Optional: Node.js for host-side development.
- Optional: `pre-commit`.
- Optional: `act`.
- Optional: `gitleaks`.
- Optional: `trivy` or `semgrep`.

## Default Technical Choices

- Web app template: Node.js, TypeScript, Vite.
- Web + database app template: Node.js, TypeScript, Fastify, Prisma, PostgreSQL.
- Database: PostgreSQL.
- Database admin UI: Adminer behind Compose profile `tools`.
- Scripts: PowerShell for Windows-friendly local development.

## Acceptance Criteria

- The repository contains a clear `AGENTS.md`.
- The repository contains documentation templates in `docs/`.
- Docker Compose defines separate app and database services.
- PostgreSQL uses a persistent named volume.
- Source code is mounted into app containers for hot reload.
- `Makefile` exposes the required commands.
- CI workflow exists and can be run locally with `act`.
- Pre-commit configuration exists.
- Basic secrets and security scans are documented and callable.
- Two starter templates exist: web app and web + PostgreSQL app.

## Open Questions

- Should future generated projects use Vite/Fastify/Prisma by default, or should a different stack become the house standard?
- Should database reset require an interactive confirmation in scripts?
- Should local scans prefer Trivy or Semgrep as the default static/security tool?
