# Security Policy

## Scope

This project is a local development template and local example app. It is not designed as a production hosted service.

## Supported Use

- Local single-PC development.
- Docker Compose based app and database services.
- Example PostgreSQL-backed web app.

## Not Included

- Production authentication.
- Public deployment hardening.
- Managed secrets storage.
- Multi-user authorization.
- Kubernetes or enterprise orchestration.

## Reporting Issues

For public repository use, open a GitHub Security Advisory if enabled, or create an issue that does not include exploitable secrets or private data.

## Secret Handling

- Never commit `.env`.
- Never commit real API keys, passwords, tokens, private keys, database dumps, or browser session files.
- Use `.env.example` for documented safe defaults.
- Run a secrets scan before publishing:

```powershell
gitleaks detect --source .
```

## Local Checks

In `my-first-app`:

```powershell
make audit
make ci-local
```

At the repository root:

```powershell
.\scripts\prepare-publication.ps1
```
