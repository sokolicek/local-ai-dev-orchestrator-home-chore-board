# Home Chore Board

Lokalna webova aplikacia pre domace tasky, pripomienky a osobny dashboard. Bezi cez Docker Compose, pouziva Fastify, Prisma a PostgreSQL.

## Start

```powershell
copy .env.example .env
make up
make migrate
make seed
```

Otvor:

```text
http://localhost:3000
```

## Prikazy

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

## Funkcie

- chore lists,
- task CRUD,
- priority,
- due dates,
- recurrence,
- automatic next recurring task creation,
- skip recurring task,
- reminders,
- daily ideas,
- short news notes,
- weather notes,
- theme/font/language settings,
- Tasker panel,
- PostgreSQL persistence.

## Validacia

```powershell
make ci-local
```

## Dokumentacia

- `docs/spec.md`
- `docs/architecture.md`
- `docs/tasks.md`
- `docs/test-plan.md`
