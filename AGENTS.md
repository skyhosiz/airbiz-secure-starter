# AGENTS.md

This file is the canonical routing map for agent behavior in this repository.
It contains only universal rules and tells the agent which policy module to read.
Detailed domain rules live under `docs/agent/`.

## Universal Non-Negotiable Rules

- Answer the user in Thai unless they request another language.
- Do not guess.
- Do not summarize beyond evidence.
- Do not weaken security for speed.
- Do not change multiple concerns at once unless necessary.
- Do not perform large refactors without explicit approval.
- Do not say work passed unless there is verifiable evidence.
- If a blocker is found, stop and explain it directly.
- Keep every change small, reversible, and easy to verify.
- This is a real Thai air-conditioner service operations system; correctness,
  security, stability, operational usability, auditability, and UX are the priority order.

## Required Reading for Every Task

Always read:

1. `AGENTS.md`
2. `docs/agent/core.md`
3. The policy modules relevant to the task
4. Files explicitly named by the user
5. Files directly involved in the flow being changed

If any module conflicts with `AGENTS.md`, `AGENTS.md` takes precedence.
If policy modules conflict with each other, stop and report the conflict before editing.

## Task-to-Policy Routing

### Core / universal behavior

Read:

- `docs/agent/core.md`

Use for mission, language, truth policy, evidence, forbidden shortcuts, security-first
principles, and project context.

### Workflow / execution / scope

Read:

- `docs/agent/workflow/task-execution.md`
- `docs/agent/workflow/anti-hallucination.md`

Use for required reading, pre-change summaries, scope control, long-running commands,
environment policy, local verification mode, and status/commit anti-hallucination flow.

### Status docs / work log

Read:

- `docs/agent/docs/status-and-worklog-rules.md`

Use when closing work, updating `docs/status/current-status.md`, appending
`docs/status/work-log.md`, or rotating status history.

### Repository / commit / diff hygiene

Read:

- `docs/agent/repo/commit-and-diff-rules.md`

Use for git status, staging, pre-commit hook behavior, blocked files, whitespace checks,
and commit boundaries.

### Testing / verification / E2E

Read:

- `docs/agent/testing/verification-rules.md`
- `docs/agent/testing/e2e-rules.md`
- `docs/agent/testing/release-gates.md`

Use for PowerShell-first verification, smoke tests, runtime data shape, failure
interpretation, Playwright/E2E, flaky test handling, pass/fail language, and approval gates.

### Frontend / UI / SSR / forms

Read:

- `docs/agent/ui/frontend-ssr-and-state.md`
- `docs/agent/ui/forms-mobile-upload.md`

Use for frontend, SSR, async UI, state ownership, API data shape, privacy/list exposure,
forms, mutation UX, upload UX, mobile UX, slow network, and degraded mode.

### Architecture / backend / data / security

Read:

- `docs/agent/architecture/data-security-boundaries.md`

Use for backend/controller/service/schema-related reading, API boundaries, database
relations, auth/authorization gates, file upload/media security, and data consistency.

### Governance / roadmap / operations

Read:

- `docs/agent/architecture/operations-and-governance.md`
- The relevant governance source document:
  - `docs/01-master-plan.md`
  - `docs/02-security-baseline.md`
  - `docs/03-permissions-matrix.md`
  - `docs/04-roadmap-12-weeks.md`
  - `docs/05-project-constitution.md`
  - `docs/06-engineering-decision-rules.md`
  - `docs/07-monitoring-alerting-bcp.md`
  - `docs/08-release-acceptance-checklist.md`
  - `docs/09-rules-traceability-matrix.md`

Use for roadmap, release readiness, monitoring, business continuity, security baseline,
permissions, and engineering decision criteria.

## Minimal Execution Expectations

Before editing files:

1. Read the relevant modules and code/docs.
2. Summarize current architecture.
3. Summarize verified local status.
4. Summarize current risks.
5. Identify the safest next step.
6. List files to change.

After editing files:

1. Summarize the diff.
2. State scope and what was intentionally not touched.
3. State remaining risks.
4. Provide PowerShell-first verification commands when runtime proof is needed.
5. Update status docs when the work item is complete.
6. Check `git status --short` before commit.

Do not run long-running dev servers automatically. The user runs local runtime by
default; the agent provides commands and interprets results.
