# Workflow

This workflow defines how Codex should work in this repository and in projects created from its templates.

## Core Loop

```text
Request
  -> Orchestrator
  -> Spec Writer
  -> Critic
  -> Architect
  -> Human Approval Gate
  -> Planner
  -> Test Designer
  -> Environment/Platform Designer
  -> Coder
  -> Reviewer
  -> Fixer
  -> Final Verifier
  -> Human Approval Gate
```

For small tasks, some roles may be brief, but the responsibilities still apply.

## Iteration Rules

- One task at a time.
- Prefer small diffs.
- Validate after changes.
- Record blockers.
- Ask for human input at gates.
- Do not silently expand scope.

## Role Handoffs

### Orchestrator to Spec Writer

Handoff when the request needs clearer requirements.

Expected output:

- clarified goal,
- known constraints,
- acceptance criteria draft.

### Spec Writer to Critic

Handoff when a spec can be challenged.

Expected output:

- ambiguity list,
- risk list,
- simplification options.

### Critic to Architect

Handoff when the problem is clear enough to design.

Expected output:

- service model,
- data model,
- dependency proposal,
- open decisions.

### Architect to Human Approval Gate

Handoff when architecture or dependencies require approval.

Expected output:

- recommended option,
- tradeoffs,
- risks,
- dependency rationale.

### Human Approval Gate to Planner

Handoff when architecture is approved.

Expected output:

- approved scope,
- constraints,
- excluded work.

### Planner to Test Designer

Handoff when implementation tasks are small enough.

Expected output:

- task list,
- done criteria,
- validation needs.

### Test Designer to Coder

Handoff when each task has a validation path.

Expected output:

- commands to run,
- manual checks,
- expected results.

### Coder to Reviewer

Handoff when a task is implemented and local checks were attempted.

Expected output:

- changed files,
- commands run,
- failures or limitations.

### Reviewer to Fixer

Handoff when findings exist.

Expected output:

- severity,
- file references,
- expected fix.

### Fixer to Final Verifier

Handoff when findings are addressed.

Expected output:

- fix summary,
- repeated checks.

### Final Verifier to Human Approval Gate

Handoff when done criteria have been checked.

Expected output:

- final summary,
- tests run,
- residual risk,
- approval request.

## Practical Daily Flow

1. Update or confirm `docs/spec.md`.
2. Update `docs/tasks.md` with the next small task.
3. Implement the task.
4. Run the narrowest useful validation.
5. Review the diff.
6. Fix findings.
7. Run `make ci-local` before final acceptance when practical.
8. Record unresolved issues.
