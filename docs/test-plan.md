# Test Plan

## Validation Philosophy

Every change should have the smallest useful validation path. Local checks should run before final approval. If a check cannot run, document why and what risk remains.

## Standard Checks

### Environment Check

Purpose: confirm required local tools exist.

Command:

```sh
pwsh ./scripts/check-env.ps1
```

### Lint

Purpose: catch formatting, syntax, and static issues.

Command:

```sh
make lint
```

### Test

Purpose: run project tests.

Command:

```sh
make test
```

### Smoke

Purpose: verify the app responds after local startup.

Command:

```sh
make smoke
```

Minimum smoke behavior:

- start services,
- wait for app health endpoint,
- fail with a clear message if unavailable.

### Migration

Purpose: apply database schema changes.

Command:

```sh
make migrate
```

### Reset Database

Purpose: reset local development database.

Command:

```sh
make reset-db
```

This is destructive and should require human approval.

### Local CI

Purpose: run the same checks expected in CI.

Command:

```sh
make ci-local
```

Preferred behavior:

- run pre-commit checks,
- run lint,
- run tests,
- run smoke checks,
- run secrets scan,
- run security scan,
- optionally run GitHub Actions locally through `act`.

## Secrets Scan

Recommended tool: `gitleaks`.

Command:

```sh
make secrets-scan
```

## Security/Static Analysis

Recommended tools:

- `trivy` for filesystem and dependency vulnerability scanning,
- `semgrep` for static code patterns.

Command:

```sh
make security-scan
```

Use whichever tool is installed locally. The script should report missing optional tools instead of failing obscurely.

## Done Criteria Mapping

- Documentation-only change: check links and headings manually.
- Script or Makefile change: run the affected command and `make ci-local` when practical.
- Compose change: run `make up`, `make logs`, `make smoke`, `make down`.
- Database change: run `make migrate`, `make test`, `make smoke`.
- Application change: run `make lint`, `make test`, `make smoke`.
