# Tasks

## T-001 - Home Chore Board API MVP

Status: Done  
Role: Coder  
Context: Replace the generated template API with a small household chore board API.  
Files likely affected: `docs/*`, `prisma/schema.prisma`, `src/server.ts`, `src/server.test.ts`, `prisma/migrations/*`  
Acceptance criteria:

- Chore list and task models exist in Prisma.
- API supports list creation, list retrieval, task creation, task retrieval, and task completion.
- Invalid input returns 400.
- Missing records return 404.
- `/health` still verifies database connectivity.

Validation:

- `make migrate`
- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

Human approval needed: No, this is the approved first orchestration test app.

## T-002 - Home Chore Board Web UI

Status: Done  
Role: Coder  
Context: Add a simple browser UI on top of the existing API without introducing a separate frontend build tool.  
Files likely affected: `public/*`, `src/app.ts`, `src/app.test.ts`, `package.json`, `docs/*`  
Acceptance criteria:

- `GET /` serves a usable web UI.
- The UI can create lists.
- The UI can create tasks.
- The UI can complete tasks.
- Existing API tests still pass.

Validation:

- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

Human approval needed: No, static serving is a small extension of the existing Fastify app.

## T-003 - Task And List Cleanup Controls

Status: Done  
Role: Coder  
Context: Add small maintenance actions so the board can be corrected during normal use.  
Files affected: `src/app.ts`, `src/app.test.ts`, `public/*`, `docs/*`  
Acceptance criteria:

- Completed tasks can be reopened.
- Tasks can be deleted.
- Lists can be deleted together with their tasks.
- Missing records return 404.
- UI exposes the controls without adding a new frontend framework.

Validation:

- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-004 - Rename And Edit Controls

Status: Done  
Role: Coder  
Context: Allow correcting existing list and task details without deleting records.  
Files affected: `src/app.ts`, `src/app.test.ts`, `public/*`, `docs/*`  
Acceptance criteria:

- Lists can be renamed.
- Task title, notes, priority, and due date can be edited.
- Invalid task edits return 400.
- Missing records return 404.
- UI exposes edit controls without adding a frontend framework.

Validation:

- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-005 - Local Dashboard And Configuration

Status: Done  
Role: Coder  
Context: Add a local personal dashboard around the chore board without introducing external API keys or a frontend build system.  
Files affected: `public/*`, `docs/*`  
Acceptance criteria:

- Dashboard shows charts based on chore task state.
- Dashboard includes a local illustration panel.
- Dashboard supports local reminders with alert-style alarm behavior.
- Dashboard includes daily idea prompts.
- Dashboard includes locally configured short news and weather notes.
- Settings panel supports color scheme, font, and language choice.

Validation:

- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-006 - Tasker And Reminder Alarm Improvements

Status: Done  
Role: Coder  
Context: Improve the dashboard with a cross-list task view and stronger local reminder behavior.  
Files affected: `public/*`, `docs/*`  
Acceptance criteria:

- Tasker panel can filter open, due today, overdue, high priority, done, and all tasks.
- Tasker panel can search across task title, notes, and list name.
- Tasker entries can jump to the relevant list.
- Reminder alarm can request browser notifications.
- Reminder alarm plays a short local beep when the browser supports Web Audio.

Validation:

- `node --check public/app.js`
- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-007 - Dependency Security Cleanup

Status: Done
Role: Fixer
Context: `npm audit` reported vulnerabilities after dashboard work, including a critical Vitest advisory.
Files affected: `package.json`, `package-lock.json`, `docs/tasks.md`
Acceptance criteria:

- Direct vulnerable packages are upgraded to patched versions.
- `npm audit --audit-level=moderate` reports zero vulnerabilities.
- Existing tests and local CI still pass.

Validation:

- `npm audit --audit-level=moderate`
- `node --check public/app.js`
- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-008 - Database-Backed Personal Hub

Status: Done
Role: Coder
Context: Move dashboard configuration, reminders, ideas, and task recurrence into PostgreSQL so the local app behaves like a reusable personal workflow hub.
Files affected: `prisma/*`, `src/app.ts`, `src/app.test.ts`, `public/*`, `scripts/seed.ts`, `Makefile`, `package.json`, `docs/*`
Acceptance criteria:

- Task recurrence is stored and editable.
- Dashboard configuration is saved through the API.
- Daily ideas are loaded from the database with UI fallback ideas.
- Reminders are created, fired, and deleted through the API.
- Demo seed data can be inserted idempotently.
- `make audit` is available and included in local CI.

Validation:

- `make migrate`
- `make seed`
- `docker compose run --rm app node --check public/app.js`
- `make lint`
- `make test`
- `make audit`
- `make smoke`
- `make ci-local`

## T-009 - Automatic Recurring Task Creation

Status: Done
Role: Coder
Context: Make recurrence operational by creating the next task when a recurring task with a due date is completed.
Files affected: `src/app.ts`, `src/app.test.ts`, `public/app.js`, `docs/*`
Acceptance criteria:

- Completing a recurring task with a due date creates the next dated task.
- Completing the same already completed task does not create duplicate next tasks.
- The UI tells the user when a next recurring task was created.
- Existing non-recurring completion behavior still works.

Validation:

- `docker compose run --rm app node --check public/app.js`
- `make lint`
- `make test`
- `make smoke`
- `make ci-local`

## T-010 - Recurring Task Skip Control

Status: Done
Role: Coder
Context: Allow postponing an open recurring task by one recurrence interval without completing it.
Files affected: `src/app.ts`, `src/app.test.ts`, `public/app.js`, `docs/*`
Acceptance criteria:

- Open recurring tasks with a due date can be skipped to their next due date.
- Non-recurring tasks cannot be skipped and return 400.
- The UI shows `Skip` only for open recurring tasks with a due date.
- Existing completion and automatic next-task behavior still works.

Validation:

- `docker compose run --rm app node --check public/app.js`
- `make lint`
- `make test`
- `make smoke`
- `make ci-local`
