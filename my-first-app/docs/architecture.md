# Home Chore Board Architecture

## Services

- `app`: Fastify API running in Docker.
- `public`: static browser UI served by the Fastify app service.
- `db`: PostgreSQL with persistent Docker volume.
- `adminer`: optional database UI behind the `tools` profile.

## Data

Prisma owns schema and migrations.

Core entities:

- `ChoreList`: a named household list.
- `ChoreTask`: a task that belongs to one list.
- `AppConfig`: JSON configuration records keyed by feature area.
- `Reminder`: local reminder records with scheduled and fired timestamps.
- `DailyIdea`: short idea prompts shown in the dashboard.

Relationship:

- One `ChoreList` has many `ChoreTask` records.

Task priority is stored as an enum:

- `LOW`
- `NORMAL`
- `HIGH`

Task recurrence is stored as an enum:

- `NONE`
- `DAILY`
- `WEEKLY`
- `MONTHLY`

## Ports

- App: `3000`
- PostgreSQL: `5432`
- Adminer: `8080`

## Local Development

The project root is mounted into the app container for hot reload.

## API Surface

- `GET /`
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
- `DELETE /tasks/:id`
- `GET /config`
- `PUT /config/:key`
- `GET /ideas`
- `POST /ideas`
- `GET /reminders`
- `POST /reminders`
- `PATCH /reminders/:id/fire`
- `DELETE /reminders/:id`

## Dashboard Persistence

The dashboard stores lightweight personal configuration in PostgreSQL through `AppConfig`:

- theme,
- font,
- language,
- short news notes,
- weather notes,
- selected daily idea.

Reminders and daily ideas are also stored in PostgreSQL. The browser keeps a small `localStorage` fallback only when the API is temporarily unavailable.

This keeps the current iteration local and avoids external API keys. Live weather, live news, account sync, and real calendar integration should be separate approved architecture decisions.
