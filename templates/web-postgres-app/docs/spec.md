# Specification

## Goal

Build a local web API backed by PostgreSQL using Fastify, Prisma, Docker Compose, and Make.

## Acceptance Criteria

- `make up` starts app and database services.
- `make migrate` applies Prisma migrations.
- `make lint` validates TypeScript.
- `make test` runs Vitest.
- `make smoke` confirms `/health` responds and database connectivity works.
