# Test Plan

Run:

```sh
make lint
make test
make migrate
make seed
make audit
make smoke
make ci-local
```

For schema changes, inspect generated migrations before applying them.

Use `npm run migrate:dev` inside the app container when creating new development migrations, then review the generated SQL before committing it.

## MVP API Tests

- Creating a list with a valid name returns 201.
- Creating a list with an empty name returns 400.
- Renaming a list updates its name.
- Listing lists returns created lists.
- Creating a task under an existing list returns 201.
- Creating a task under a missing list returns 404.
- Updating a task changes its title, notes, priority, and due date.
- Creating and updating a task can store recurrence.
- Listing tasks returns tasks ordered by creation time.
- Completing a task sets `completedAt`.
- Completing a recurring task with a due date creates exactly one next task.
- Completing an already completed recurring task does not create duplicate next tasks.
- Skipping an open recurring task with a due date moves it to its next due date.
- Skipping a non-recurring task returns 400.
- Reopening a task clears `completedAt`.
- Deleting a task removes it from the selected list.
- Deleting a list makes its tasks inaccessible.
- Completing a missing task returns 404.
- Saving app configuration persists a JSON value by key.
- Creating an idea stores it and listing ideas returns it.
- Creating, firing, and deleting reminders works through the API.

## Web UI Tests

- `GET /` returns HTML containing `Home Chore Board`.
- Manual browser smoke: create a list, rename it, create a task, edit it, mark it done, reopen it, delete it, then delete the list.
- Manual dashboard smoke: change theme, font, and language; create a reminder; update news and weather notes; rotate the daily idea; refresh the page and confirm settings persist.
- Manual Tasker smoke: search for a task, switch filters, open a task's list from the Tasker panel, and request notification permission.
- Manual recurrence smoke: create a daily, weekly, or monthly task with a due date, use Skip, then complete it and confirm the next dated task appears once.
