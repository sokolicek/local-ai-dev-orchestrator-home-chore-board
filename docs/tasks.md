# Tasks

Use this file as the working task board for Codex and the human developer.

## Status Values

- `Proposed`
- `Approved`
- `In Progress`
- `Blocked`
- `Review`
- `Done`

## Task Template

```text
ID:
Title:
Role:
Status:
Context:
Files likely affected:
Acceptance criteria:
Validation:
Human approval needed:
Notes:
```

## Initial Task Board

### T-001 - Confirm Default Stack

Role: Human Approval Gate  
Status: Proposed  
Context: The template currently assumes Node.js + TypeScript + Vite for web apps and Fastify + Prisma for web + PostgreSQL apps.  
Files likely affected: `templates/`, `docs/spec.md`, `docs/architecture.md`  
Acceptance criteria: Default stack is approved or replaced.  
Validation: Documentation reflects the selected stack.  
Human approval needed: Yes

### T-002 - Validate Local Tooling

Role: Environment/Platform Designer  
Status: Proposed  
Context: Confirm Docker, Compose, Make, PowerShell, pre-commit, act, gitleaks, and security scanner availability.  
Files likely affected: `scripts/check-env.ps1`  
Acceptance criteria: Missing tools are reported clearly.  
Validation: `make check-env` or script equivalent runs locally.  
Human approval needed: No

### T-003 - Generate First Real Project From Template

Role: Orchestrator  
Status: Proposed  
Context: Use `templates/web-app` or `templates/web-postgres-app` to create a real application workspace.  
Files likely affected: new project directory  
Acceptance criteria: Project starts with `make up` and validates with `make ci-local`.  
Validation: `make up`, `make smoke`, `make ci-local`  
Human approval needed: Yes, for project name and stack
