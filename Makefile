SHELL := powershell.exe
.SHELLFLAGS := -NoProfile -ExecutionPolicy Bypass -Command

COMPOSE ?= docker compose

.PHONY: help check-env up up-tools down logs lint test smoke migrate reset-db ci-local pre-commit secrets-scan security-scan

help:
	@Write-Host "Available commands:"
	@Write-Host "  make check-env"
	@Write-Host "  make up"
	@Write-Host "  make up-tools"
	@Write-Host "  make down"
	@Write-Host "  make logs"
	@Write-Host "  make lint"
	@Write-Host "  make test"
	@Write-Host "  make smoke"
	@Write-Host "  make migrate"
	@Write-Host "  make reset-db"
	@Write-Host "  make ci-local"
	@Write-Host "  make pre-commit"
	@Write-Host "  make secrets-scan"
	@Write-Host "  make security-scan"

check-env:
	@./scripts/check-env.ps1

up:
	@$(COMPOSE) up -d --build

up-tools:
	@$(COMPOSE) --profile tools up -d --build

down:
	@$(COMPOSE) down

logs:
	@$(COMPOSE) logs -f

lint:
	@$(COMPOSE) run --rm app sh -c "if [ -f package.json ]; then npm run lint; else echo 'No package.json; skipping lint.'; fi"

test:
	@$(COMPOSE) run --rm app sh -c "if [ -f package.json ]; then npm test; else echo 'No package.json; skipping tests.'; fi"

smoke:
	@./scripts/smoke.ps1

migrate:
	@$(COMPOSE) run --rm app sh -c "if [ -f package.json ] && npm run | grep -q ' migrate'; then npm run migrate; else echo 'No migrate script configured.'; fi"

reset-db:
	@./scripts/reset-db.ps1

ci-local:
	@./scripts/ci-local.ps1

pre-commit:
	@pre-commit run --all-files

secrets-scan:
	@./scripts/secrets-scan.ps1

security-scan:
	@./scripts/security-scan.ps1
