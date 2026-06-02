# Publish To GitHub

Recommended public host: GitHub.

Reason:

- free public repositories,
- familiar open-source workflow,
- GitHub Actions support,
- Issues, README, releases, and repository discovery are straightforward,
- easiest onboarding for most developers.

Alternatives:

- Codeberg: good free/libre and non-profit alternative, especially for EU/open-source preference.
- GitLab.com: powerful CI/CD platform, but heavier than needed for this local-first template.

## Recommended Repository Name

```text
local-ai-dev-orchestrator-home-chore-board
```

Shorter alternative:

```text
local-ai-dev-orchestrator
```

## Suggested Description

```text
Local Docker Compose based AI-assisted development orchestrator template with a PostgreSQL-backed Home Chore Board example app.
```

## Suggested Topics

```text
codex
ai-assisted-development
docker-compose
postgresql
fastify
prisma
local-first
developer-tools
workflow
home-automation
```

## Before Publishing

Run from repository root:

```powershell
.\scripts\prepare-publication.ps1
```

Run from app directory:

```powershell
cd .\my-first-app
make ci-local
```

Optional:

```powershell
gitleaks detect --source .
trivy fs .
pre-commit run --all-files
```

## Files That Must Not Be Published

- `.env`
- `node_modules/`
- `dist/`
- local database data
- Docker volumes
- logs
- real secrets

The release packaging script already excludes common local-only files, but Git publishing should still be checked manually.

## Create Repository On GitHub

1. Open GitHub.
2. Create a new public repository.
3. Use the recommended name.
4. Do not initialize with README, license, or `.gitignore`; this project already contains them.
5. Copy the remote URL.

## Push With Git CLI

If Git is installed and available in PATH:

```powershell
git init
git add .
git status
git commit -m "Initial public release"
git branch -M main
git remote add origin https://github.com/YOUR_USER/local-ai-dev-orchestrator-home-chore-board.git
git push -u origin main
```

If Git is not in PATH, install it first or use GitHub Desktop.

## Automated Push With GitHub CLI

Install GitHub CLI:

```powershell
choco install gh -y
```

Login:

```powershell
gh auth login
```

Then publish from the repository root:

```powershell
.\scripts\publish-github.ps1
```

To publish under a custom repository name:

```powershell
.\scripts\publish-github.ps1 -RepoName your-repo-name
```

The script runs publication checks, initializes Git if needed, commits the current project, creates a public GitHub repository, and pushes `main`.

## Push With GitHub Desktop

1. Open GitHub Desktop.
2. Add existing repository.
3. Select this project folder.
4. Review changed files carefully.
5. Commit as `Initial public release`.
6. Publish repository.
7. Choose public visibility.

## After Publishing

Enable or check:

- Issues,
- Discussions if you want feedback,
- Dependabot alerts,
- secret scanning if available,
- branch protection after the first push,
- GitHub Actions.

## First Release

Create a GitHub Release:

- tag: `v0.1.0`
- title: `Initial local AI development orchestrator release`
- attach ZIP from `dist/` if desired.

Release notes:

```text
Initial public release with Codex workflow docs, Docker Compose templates, Makefile commands, scripts, and Home Chore Board example app.
```
