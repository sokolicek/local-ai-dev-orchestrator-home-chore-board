# Example Global ~/.codex/AGENTS.md

Use this as an optional starting point for a personal global Codex configuration. Do not copy project-specific secrets or private paths into a global file.

## Global Codex Rules

- Prefer plan-first work.
- Read project `AGENTS.md` before editing.
- Keep changes small and scoped.
- Ask for human approval before architecture changes, new dependencies, destructive commands, or database resets.
- Prefer `make` commands when a project provides them.
- Run relevant validation before final response.
- Never commit real secrets.
- Do not use Kubernetes or enterprise infrastructure unless the project explicitly requires it.

## Local Development Defaults

- Prefer Docker Compose for local services.
- Prefer PostgreSQL for relational database templates.
- Prefer `.env.example` for documented configuration.
- Prefer pre-commit and local CI checks before final approval.

## Review Defaults

- Findings first.
- Include file and line references when reviewing code.
- Prioritize correctness, security, regressions, and missing tests.
