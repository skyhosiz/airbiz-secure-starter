# Workflow Rules

ไฟล์นี้เป็น compatibility summary สำหรับ workflow gates
รายละเอียด canonical อยู่ที่:

- `docs/agent/workflow/task-execution.md`
- `docs/agent/workflow/anti-hallucination.md`
- `docs/agent/workflow/session-handoff-and-review.md`

## Discovery Gate

- identify task type: discovery, implementation, bugfix, refactor, security, test-only, docs-only หรือ release/hotfix
- inspect relevant files before proposing changes
- run context budget checks during repo hygiene/refactor discovery when relevant
- summarize current architecture
- identify likely files to change
- identify risks
- propose validation plan
- do not edit files yet when approval is required

## Implementation Gate

- stay inside approved scope
- reuse existing architecture patterns
- preserve auth, RBAC, branch scope, validation, audit logging และ privacy boundaries
- add or update tests for behavior changes
- avoid scope creep and drive-by refactors
- keep changes small, reversible และ reviewable
- treat context budget warnings as discovery signals, not automatic permission to refactor
- do not refactor E2E or source files based only on line count

## Validation Gate

- run focused tests first
- run build/typecheck where relevant
- run `git diff --check`
- skipped tests are not proof
- report passed, failed, skipped, blocked และ not-attempted counts explicitly
- explain blocked commands honestly

## Commit Gate

- review full diff before staging
- stage only intended files
- ensure validation passed
- use a clear conventional commit message
- do not commit secrets, generated junk, test artifacts หรือ unrelated files

## Push Gate

- push only the intended branch
- never push `main` directly
- never force push unless explicitly authorized
- stop and summarize after push

## PR Gate

- PR must explain summary, what changed, security/RBAC/privacy impact, validation, out-of-scope items และ risks
- PR body must have no placeholders and validation must be real output
- branch, PR title, PR heading, and commit message must not contain `codex`
- keep PR focused
- do not merge unless instructed
- use separate PRs for E2E helper extraction or source refactors

## Merge Gate

- confirm no conflicts
- confirm validation proof
- prefer squash merge for small single-scope PRs when appropriate
- use an explicit squash merge subject
- delete remote feature branch after merge only when safe and instructed/confirmed
- sync local `main` after merge before starting new work

## Session Handoff Gate

- open a new session after a finished slice when status docs are updated, merge/sync is complete, or context pressure is high
- do not reset while waiting for validation output or before writing a compact handoff
- handoff must include branch, HEAD, diff scope, validation output, skipped tests, risks, PR/merge/sync/delete-branch state, and next step
- use subagents for narrow discovery or independent review only; main agent remains accountable for scope and approval gates
