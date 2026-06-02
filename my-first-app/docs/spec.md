# Home Chore Board Specification

## Goal

Build a small self-hosted household chore board web app. The app helps one household track chore lists and tasks locally with PostgreSQL persistence.

## MVP Scope

- Create chore lists, such as `Kitchen`, `Kids`, `Garden`, or `Homelab`.
- List all chore lists.
- Add tasks to a list.
- List tasks for a list.
- Add optional task recurrence: none, daily, weekly, or monthly.
- Mark a task complete.
- Use a simple web UI in the browser.
- Keep a `/health` endpoint for smoke testing.

## Non-Goals

- No authentication in the first iteration.
- No calendar integration in the first iteration.
- No user accounts in the first web iteration.
- No external weather or news provider until an API source is explicitly approved.

## API Acceptance Criteria

- `GET /health` returns `{ "ok": true }` and checks database connectivity.
- `GET /lists` returns chore lists ordered by creation time.
- `POST /lists` creates a list from a non-empty `name`.
- `GET /lists/:id/tasks` returns tasks for an existing list.
- `POST /lists/:id/tasks` creates a task with `title`, optional `notes`, optional `priority`, optional `dueDate`, and optional `recurrence`.
- `PATCH /tasks/:id` updates task title, notes, priority, due date, and recurrence.
- `PATCH /tasks/:id/complete` marks an existing task complete and creates the next task when recurrence and due date are set.
- `PATCH /tasks/:id/skip-next` moves an open recurring task with a due date to its next due date.
- `GET /config` returns stored app configuration.
- `PUT /config/:key` stores app configuration.
- `GET /ideas` and `POST /ideas` manage short daily idea prompts.
- `GET /reminders`, `POST /reminders`, `PATCH /reminders/:id/fire`, and `DELETE /reminders/:id` manage local reminders.
- Invalid input returns HTTP 400.
- Missing records return HTTP 404.

## Web Acceptance Criteria

- `GET /` serves the Home Chore Board web UI.
- The UI shows a local dashboard with summary charts.
- The UI shows a local illustration/image panel.
- The UI supports PostgreSQL-backed reminders with browser alerts while the page is open.
- The UI can request browser notification permission for reminders.
- The UI plays a short local alarm beep for due reminders when supported by the browser.
- The UI includes a Tasker panel with filters and search across tasks.
- The UI shows daily idea prompts stored in the database, with built-in fallback prompts.
- The UI includes short news notes configured in the database.
- The UI includes weather notes configured in the database.
- The UI supports database-backed color scheme, font, and language settings.
- The UI can create lists.
- The UI can rename lists.
- The UI can create tasks for the selected list.
- The UI can edit task title, notes, priority, due date, and recurrence.
- The UI can mark tasks complete and reports when the next recurring task was created.
- The UI can skip an open recurring task to its next due date.
- The UI can reopen completed tasks.
- The UI can delete tasks.
- The UI can delete a list and its tasks.
- The UI shows online/offline health status.

## Future Decisions

- Choose a live weather provider if automatic weather is needed.
- Choose a live news/RSS source if automatic news is needed.
- Decide whether recurring tasks need a custom snooze duration beyond the built-in recurrence interval.
- Decide whether a richer reminder schedule needs snooze/repeat support.

## Local Acceptance Criteria

- `make up` starts app and database services.
- `make migrate` applies Prisma migrations.
- `make seed` inserts idempotent demo data.
- `make lint` validates TypeScript.
- `make test` runs Vitest.
- `make audit` runs npm vulnerability audit.
- `make smoke` confirms `/health` responds and database connectivity works.
- `make ci-local` passes.
