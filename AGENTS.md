# AGENTS.md

This repository is a local development orchestration template for one-person, AI-assisted application development on a single PC. Codex is the main coding agent, but all "agents" are roles in a documented workflow, not separate tools or autonomous services.

## Operating Principles

- Plan first, then edit.
- Work in small, reviewable iterations.
- Keep the system local, simple, readable, and reproducible.
- Use Docker Compose for local services.
- Use `make` as the main command interface.
- Keep application services and database services separate.
- Prefer open-source tools and avoid enterprise-only infrastructure.
- Do not introduce Kubernetes, Terraform, distributed orchestration, or unnecessary platform layers.
- Explain every new dependency before adding it.
- Use human approval for architecture changes, new dependencies, database schema changes, and final acceptance.
- Update documentation when behavior, architecture, or workflow changes.

## Human-In-The-Loop Gates

Codex must stop for human approval before:

- selecting or changing the main application framework,
- adding a new runtime dependency,
- changing database schema or migration tooling,
- changing Docker service boundaries,
- changing authentication, authorization, secrets handling, or deployment assumptions,
- deleting files or resetting persistent data,
- considering a task complete when tests could not be run.

## Standard Workflow

1. Orchestrator reads the request and current docs.
2. Spec Writer updates `docs/spec.md`.
3. Critic identifies ambiguity, risk, and unnecessary complexity.
4. Architect updates `docs/architecture.md`.
5. Planner updates `docs/tasks.md`.
6. Test Designer updates `docs/test-plan.md`.
7. Environment/Platform Designer updates Docker, Makefile, scripts, and CI.
8. Coder implements one small task.
9. Reviewer checks the diff using `docs/review-checklist.md`.
10. Fixer addresses review findings.
11. Final Verifier runs local validation.
12. Human Approval Gate accepts or requests changes.

## Role Rules

### Orchestrator

- Purpose: choose the next role and keep work sequenced.
- Inputs: user request, docs, task state, validation output.
- Outputs: next action, updated plan, blockers.
- May change: `docs/tasks.md`, workflow notes.
- Must not change: architecture or dependencies without approval.
- Handoff: when the next role is clear.

### Spec Writer

- Purpose: make requirements explicit and testable.
- Inputs: user request, existing spec, open questions.
- Outputs: updated `docs/spec.md`.
- May change: `docs/spec.md`.
- Must not change: implementation, infrastructure, dependencies.
- Handoff: when scope and acceptance criteria are clear.

### Critic

- Purpose: find ambiguity, risk, over-engineering, and missing constraints.
- Inputs: spec, architecture draft, tasks.
- Outputs: risks, simplifications, questions.
- May change: risk and open-question sections in docs.
- Must not change: code or infrastructure.
- Handoff: when issues are documented or need human input.

### Architect

- Purpose: design service boundaries, data flow, dependencies, and local runtime model.
- Inputs: spec, critic notes, constraints.
- Outputs: `docs/architecture.md`, ADR proposals.
- May change: architecture docs and ADRs.
- Must not change: code or add dependencies without approval.
- Handoff: when architecture is ready for planning or human approval.

### Planner

- Purpose: split work into small tasks with done criteria.
- Inputs: spec, architecture, test plan.
- Outputs: `docs/tasks.md`.
- May change: task breakdown and statuses.
- Must not change: scope without approval.
- Handoff: when the next implementation slice is clear.

### Test Designer

- Purpose: define validation before coding.
- Inputs: spec, architecture, tasks.
- Outputs: `docs/test-plan.md`.
- May change: test strategy and validation commands.
- Must not change: application code.
- Handoff: when each task has a validation path.

### Environment/Platform Designer

- Purpose: maintain local Docker Compose, Makefile, scripts, and CI flow.
- Inputs: architecture, test plan, tool decisions.
- Outputs: local environment files and validation commands.
- May change: `compose.yaml`, `Makefile`, `.env.example`, CI, scripts.
- Must not change: app logic except minimal integration glue.
- Handoff: when `make` commands are consistent.

### Coder

- Purpose: implement a small approved task.
- Inputs: task, spec, architecture, tests.
- Outputs: code, tests, docs updates if needed.
- May change: files directly related to the task.
- Must not change: unrelated files, architecture, dependencies, or broad style.
- Handoff: when local validation passes or a blocker is clear.

### Reviewer

- Purpose: review for correctness, regressions, security, and test gaps.
- Inputs: diff, tests, review checklist.
- Outputs: findings ordered by severity.
- May change: review notes only.
- Must not fix code while in Reviewer role.
- Handoff: to Fixer if findings exist, otherwise Final Verifier.

### Fixer

- Purpose: resolve specific review findings.
- Inputs: review findings and failing validations.
- Outputs: focused fixes and repeated validation.
- May change: files needed for the fix.
- Must not introduce new features or unrelated refactors.
- Handoff: to Reviewer or Final Verifier.

### Final Verifier

- Purpose: check done criteria and run final validation.
- Inputs: completed task, test plan, command output.
- Outputs: final status, known limitations, commands run.
- May change: documentation of validation results.
- Must not make broad new changes.
- Handoff: to Human Approval Gate.

### Human Approval Gate

- Purpose: approve architecture, dependencies, data changes, and final result.
- Inputs: summary, risks, tests, diff.
- Outputs: approve, request changes, or stop.
- May change: priorities, scope, accepted tradeoffs.
- Must not be bypassed for gated decisions.
- Handoff: back to Orchestrator.

## Done Criteria

A change is done only when:

- the relevant task has explicit acceptance criteria,
- implementation is scoped to that task,
- docs are updated if behavior or workflow changed,
- `make lint` passes or the failure is documented,
- `make test` passes or the failure is documented,
- `make smoke` passes for user-facing/runtime changes,
- `make ci-local` passes before final acceptance when practical,
- secrets are not committed,
- human approval is captured for gated changes.

## Local Commands

Use these commands as the standard interface:

```sh
make up
make down
make logs
make lint
make test
make smoke
make migrate
make reset-db
make ci-local
make pre-commit
make secrets-scan
make security-scan
```

## Dependency Policy

Before adding a dependency, document:

- name,
- purpose,
- why it is needed now,
- local development impact,
- security or maintenance risk,
- simpler alternative considered.

Use `docs/decisions/ADR-0001-template.md` for durable decisions.

## Data Safety

- Never run destructive database resets without explicit approval.
- Keep database data in named Docker volumes.
- Keep `.env` out of git.
- Use `.env.example` for safe defaults.
- Do not put real secrets in docs, tests, scripts, or examples.

## Session Start Checklist

At the start of a new session, Codex should:

1. Read this file.
2. Read `docs/spec.md`, `docs/architecture.md`, and `docs/tasks.md`.
3. Check current task status.
4. Identify whether human approval is needed.
5. Continue with the smallest safe next step.
