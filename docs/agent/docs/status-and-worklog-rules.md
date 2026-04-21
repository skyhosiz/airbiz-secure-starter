# Status and Work-Log Rules

Use this file for persistent project status and work-log maintenance.
`AGENTS.md` remains the canonical entry point.

## Required Files

The project status must be persisted in repository files, not only in chat.

- `docs/status/current-status.md`
  - latest project snapshot
  - reflects current status only
  - not append-only
- `docs/status/work-log.md`
  - append-only log
  - records every completed work item in time order
  - docs `01` through `09` must not be used as a substitute for the work log

## Required After Every Completed Work Item

- Update `docs/status/current-status.md`.
- Append a new entry to `docs/status/work-log.md`.
- Do not rewrite old work-log entries except typo/format fixes that do not change facts.
- If work is not complete, do not append it as complete.
- If there is no real verification evidence, state the true verification level:
  compile, API smoke, HTML/content smoke, E2E, or not yet checked.

## Minimum Current Status Contents

`current-status.md` must include at least:

- latest status
- completed work
- work in progress
- not yet done
- remaining risks
- safest next step
- latest proof/verification status

## Minimum Work-Log Entry Contents

Each entry in `work-log.md` must include at least:

- date/time
- work performed
- files changed
- result
- evidence
- not done
- next step

## Archive Rule

Do not use docs `01` through `09` as work-log archives. If rotation is needed,
use `docs/status/archive/` and keep entries unchanged.
