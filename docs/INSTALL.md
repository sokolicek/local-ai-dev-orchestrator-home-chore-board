# Installation

This guide explains how to install and run the Local AI Development Orchestrator package on a Windows PC.

## Requirements

Required:

- Docker Desktop
- Docker Compose
- Make for Windows
- PowerShell

Recommended:

- Git
- GitHub CLI
- pre-commit
- act for local GitHub Actions runs
- gitleaks for secrets scanning
- Trivy for security scanning

## Install Tools

### Docker Desktop

1. Install Docker Desktop for Windows.
2. Enable the WSL2 backend if Docker asks for it.
3. Verify:

```powershell
docker --version
docker compose version
```

### Make

With Chocolatey:

```powershell
choco install make -y
```

Verify:

```powershell
make --version
```

If Make is not in PATH, use:

```powershell
C:\ProgramData\chocolatey\bin\make.exe --version
```

### Git

```powershell
choco install git -y
```

Verify:

```powershell
git --version
```

### GitHub CLI

```powershell
choco install gh -y
gh auth login
```

Verify:

```powershell
gh auth status
```

### pre-commit

```powershell
pip install pre-commit
pre-commit --version
```

### act

```powershell
choco install act-cli -y
act --version
```

### gitleaks

```powershell
choco install gitleaks -y
gitleaks version
```

### Trivy

```powershell
choco install trivy -y
trivy --version
```

## Clone The Repository

```powershell
git clone https://github.com/sokolicek/local-ai-dev-orchestrator-home-chore-board.git
cd local-ai-dev-orchestrator-home-chore-board
```

## Check The Environment

From the repository root:

```powershell
.\scripts\check-env.cmd
```

Required tools should report `OK`.

## Run The Example App

```powershell
cd .\my-first-app
copy .env.example .env
make up
make migrate
make seed
```

Open:

```text
http://localhost:3000
```

## Validate The Installation

```powershell
make lint
make test
make smoke
make audit
make ci-local
```

If `make ci-local` passes, the local installation is ready.

## Stop Services

```powershell
make down
```

Database data remains in the Docker volume.

## Reset The Database

This is destructive:

```powershell
make reset-db
```

Use it only when you intentionally want to remove local database state.

## Troubleshooting

### `make` Is Not Found

Open a new terminal or use the full path:

```powershell
C:\ProgramData\chocolatey\bin\make.exe up
```

### Docker Is Not Running

Start Docker Desktop and wait until the engine is ready.

### Port 3000 Is Already Used

Stop the other process or change the port mapping in `my-first-app/compose.yaml`.

### Prisma Client Looks Outdated

Run:

```powershell
make migrate
make lint
```

The Makefile regenerates Prisma Client during validation commands.
