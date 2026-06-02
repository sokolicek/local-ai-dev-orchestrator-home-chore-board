# Test Plan

Run:

```sh
make lint
make test
make migrate
make smoke
make ci-local
```

For schema changes, inspect generated migrations before applying them.

Use `npm run migrate:dev` inside the app container when creating new development migrations, then review the generated SQL before committing it.
