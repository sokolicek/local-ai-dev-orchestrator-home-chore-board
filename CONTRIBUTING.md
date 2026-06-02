# Contributing

This project is designed as a local-first AI-assisted development template and example app.

## Development Workflow

Before changing code:

1. Read `AGENTS.md`.
2. Read `docs/spec.md`, `docs/architecture.md`, `docs/tasks.md`, and `docs/test-plan.md`.
3. Keep changes small and scoped.
4. Update docs when behavior changes.
5. Run relevant validation before submitting changes.

## Local Validation

For the example app:

```powershell
cd my-first-app
copy .env.example .env
make up
make migrate
make lint
make test
make smoke
make ci-local
```

## Dependency Policy

New dependencies should be justified before they are added:

- name,
- purpose,
- why it is needed now,
- simpler alternative considered,
- local development impact,
- security or maintenance risk.

## Pull Requests

Pull requests should include:

- what changed,
- why it changed,
- validation commands run,
- known limitations.

Do not include secrets, `.env` files, generated dependency folders, or local database data.
