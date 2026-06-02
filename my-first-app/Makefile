SHELL := powershell.exe
.SHELLFLAGS := -NoProfile -ExecutionPolicy Bypass -Command

COMPOSE ?= docker compose

.PHONY: up up-tools down logs lint test smoke migrate seed audit reset-db ci-local

up:
	@$(COMPOSE) up -d --build

up-tools:
	@$(COMPOSE) --profile tools up -d --build

down:
	@$(COMPOSE) down

logs:
	@$(COMPOSE) logs -f

lint:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run prisma:generate && npm run lint"

test:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run prisma:generate && npm test"

smoke:
	@powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/smoke.ps1

migrate:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run migrate && npm run prisma:generate"

seed:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run seed"

audit:
	@$(COMPOSE) run --rm app sh -c "npm install && npm run audit"

reset-db:
	@powershell.exe -NoProfile -ExecutionPolicy Bypass -File ./scripts/reset-db.ps1

ci-local:
	@$(COMPOSE) config | Out-Null
	@$(MAKE) migrate
	@$(MAKE) lint
	@$(MAKE) test
	@$(MAKE) audit
	@$(MAKE) smoke
