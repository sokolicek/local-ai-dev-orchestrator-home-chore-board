SHELL := powershell.exe
.SHELLFLAGS := -NoProfile -ExecutionPolicy Bypass -Command

COMPOSE ?= docker compose

.PHONY: up down logs lint test smoke migrate reset-db ci-local

up:
	@$(COMPOSE) up -d --build

down:
	@$(COMPOSE) down

logs:
	@$(COMPOSE) logs -f

lint:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run lint"

test:
	@$(COMPOSE) run --rm app sh -c "npm install && npm test"

smoke:
	@powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/smoke.ps1

migrate:
	@Write-Host "No database migrations for web-app template."

reset-db:
	@Write-Host "No database configured for web-app template."

ci-local:
	@$(COMPOSE) config | Out-Null
	@$(MAKE) lint
	@$(MAKE) test
	@$(MAKE) smoke
