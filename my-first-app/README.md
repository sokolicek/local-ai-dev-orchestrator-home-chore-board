# Home Chore Board

Home Chore Board is the complete example application for the Local AI Development Orchestrator template. It is a local-first household dashboard that runs with Docker Compose and stores data in PostgreSQL.

## Status

The app is functional as a local demo and development reference. It is not production-hardened and does not include authentication.

## Features

| Feature | Status |
| --- | --- |
| Lists and tasks | Working |
| Task priority | Working |
| Due dates | Working |
| Recurrence | Working |
| Automatic next recurring task | Working |
| Skip recurring task | Working |
| Reminders | Working |
| Daily ideas | Working |
| Short news notes | Working |
| Weather notes | Working, manually configured |
| Theme/font/language settings | Working |
| Tasker search and filters | Working |
| PostgreSQL persistence | Working |
| API tests | Working |

## Architecture

```mermaid
flowchart LR
  Browser["Browser"] --> App["Fastify app"]
  App --> Static["Static UI"]
  App --> API["REST API"]
  API --> Prisma["Prisma"]
  Prisma --> DB["PostgreSQL"]
  DB --> Volume["Docker volume"]
```

## Start

```powershell
copy .env.example .env
make up
make migrate
make seed
```

Open:

```text
http://localhost:3000
```

## Commands

```powershell
make up
make down
make logs
make migrate
make seed
make lint
make test
make smoke
make audit
make ci-local
make reset-db
```

## API Overview

Implemented endpoints include:

- `GET /health`
- `GET /lists`
- `POST /lists`
- `PATCH /lists/:id`
- `DELETE /lists/:id`
- `GET /lists/:id/tasks`
- `POST /lists/:id/tasks`
- `PATCH /tasks/:id`
- `PATCH /tasks/:id/complete`
- `PATCH /tasks/:id/reopen`
- `PATCH /tasks/:id/skip-next`
- `DELETE /tasks/:id`
- `GET /config`
- `PUT /config/:key`
- `GET /ideas`
- `POST /ideas`
- `GET /reminders`
- `POST /reminders`
- `PATCH /reminders/:id/fire`
- `DELETE /reminders/:id`

## Validation

```powershell
make ci-local
```

This runs migrations, TypeScript validation, tests, audit, and smoke checks.

## Not Included Yet

- authentication,
- multi-user support,
- live weather provider,
- live news/RSS provider,
- calendar sync,
- mobile push notifications,
- Playwright UI test suite,
- polished modal editor for tasks.

## Next Ideas

- replace browser `prompt` edit dialogs with a modal form,
- add JSON export/import,
- add optional RSS/news feed,
- add optional weather provider,
- add Playwright UI smoke tests if the dependency is approved,
- add simple data backup/restore scripts.

## Documentation

- [Specification](docs/spec.md)
- [Architecture](docs/architecture.md)
- [Tasks](docs/tasks.md)
- [Test plan](docs/test-plan.md)
