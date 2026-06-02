# Public Repository Checklist

Use this before pushing to a public Git host.

## Required

- [ ] Project root has `README.md`.
- [ ] License is present.
- [ ] `.env` files are excluded.
- [ ] `.env.example` files contain only safe example values.
- [ ] `node_modules/` is excluded.
- [ ] `dist/` is excluded or intentionally omitted from Git.
- [ ] Local test copies such as `my-first-app-test/` are excluded.
- [ ] No database dumps are included.
- [ ] No Docker volumes are included.
- [ ] No private absolute paths are required for installation.
- [ ] `docs/INSTALL.md` explains setup.
- [ ] `docs/USAGE.md` explains use.
- [ ] `docs/PUBLICATION-GITHUB.md` explains publishing.
- [ ] `SECURITY.md` exists.
- [ ] `CONTRIBUTING.md` exists.

## Validation

- [ ] `.\scripts\prepare-publication.ps1` passes.
- [ ] `my-first-app: make ci-local` passes.
- [ ] `gitleaks detect --source .` passes, if installed.
- [ ] `trivy fs .` passes, if installed.
- [ ] `pre-commit run --all-files` passes, if installed.
- [ ] `gh auth status` passes, if using `scripts/publish-github.ps1`.

## Suggested GitHub Settings

- [ ] Repository visibility: public.
- [ ] Default branch: `main`.
- [ ] Issues enabled.
- [ ] Actions enabled.
- [ ] Dependabot alerts enabled.
- [ ] Secret scanning enabled if available.
- [ ] Branch protection enabled after first push.

## Suggested Release Metadata

Repository name:

```text
local-ai-dev-orchestrator-home-chore-board
```

Description:

```text
Local Docker Compose based AI-assisted development orchestrator template with a PostgreSQL-backed Home Chore Board example app.
```

Topics:

```text
codex, ai-assisted-development, docker-compose, postgresql, fastify, prisma, local-first, developer-tools, workflow
```
