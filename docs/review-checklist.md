# Review Checklist

Use this checklist in Reviewer role.

## Correctness

- Does the change satisfy the task acceptance criteria?
- Is behavior covered by tests or smoke checks?
- Are edge cases handled clearly?
- Are failures actionable and easy to understand?

## Scope Control

- Is the diff limited to the task?
- Are unrelated refactors avoided?
- Are generated files or local artifacts excluded?
- Are docs updated only where useful?

## Architecture

- Does the change respect service boundaries?
- Are app and database responsibilities separate?
- Are new dependencies documented and approved?
- Are migrations and data changes explicit?

## Local Environment

- Does `make up` still work?
- Does `make down` cleanly stop services?
- Are source mounts compatible with hot reload?
- Are persistent volumes used only for data that should persist?
- Are ports configurable through `.env`?

## Security

- Are secrets excluded from git?
- Does `.env.example` contain only safe values?
- Are dangerous reset/delete operations guarded?
- Does the change avoid logging sensitive values?
- Did secrets scan run or is the reason documented?

## Testing

- Did `make lint` run?
- Did `make test` run?
- Did `make smoke` run for runtime changes?
- Did `make ci-local` run before final approval when practical?
- Are failures documented with next steps?

## Human Approval

- Was approval obtained for architecture changes?
- Was approval obtained for new dependencies?
- Was approval obtained for database resets or schema changes?
- Was approval obtained for final acceptance?
