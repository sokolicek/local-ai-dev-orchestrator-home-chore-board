# Architecture

## Services

- `app`: Fastify API running in Docker.
- `db`: PostgreSQL with persistent Docker volume.
- `adminer`: optional database UI behind the `tools` profile.

## Data

Prisma owns schema and migrations.

## Ports

- App: `3000`
- PostgreSQL: `5432`
- Adminer: `8080`

## Local Development

The project root is mounted into the app container for hot reload.
