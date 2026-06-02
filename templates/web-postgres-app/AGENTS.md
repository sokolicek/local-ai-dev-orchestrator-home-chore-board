# AGENTS.md

This project was generated from the `web-postgres-app` template.

Follow the root workflow principles:

- plan first,
- make one small change at a time,
- use `make` commands for validation,
- keep app and database concerns separate,
- request human approval before changing schema, migration tooling, or dependencies.

Default stack:

- Node.js
- TypeScript
- Fastify
- Prisma
- PostgreSQL

Done criteria:

- `make lint` passes,
- `make test` passes,
- `make migrate` works after schema changes,
- `make smoke` passes for runtime changes.
