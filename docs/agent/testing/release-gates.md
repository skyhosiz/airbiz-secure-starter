# Release Gates and Approval Rules

Use this file when summarizing pass/fail, defining evidence gates, or deciding
whether a task needs renewed approval. `AGENTS.md` remains the canonical entry point.

## Before Saying PASS

Before saying work passed, evidence must match the change type.

For backend patches, at minimum:

- clear diff
- compile/type check when relevant
- real API response or real command output

For frontend patches, at minimum:

- route opens
- required content exists in HTML or screenshot
- important interaction has real evidence, or is explicitly not yet checked

For end-to-end flows, at minimum:

- real input
- real response
- page/list/update reflects the result

If evidence is incomplete, use precise levels:

- passed at compile level
- passed at API smoke level
- passed at HTML/content smoke level
- browser interaction not yet verified

Do not collapse all evidence into a broad "passed".

## Release Gates by Change Type

Frontend read-only patch:

- route opens
- new content renders
- important existing fields remain

Frontend mutation patch:

- real API smoke
- real read-back verification
- page reflects result
- state whether browser interaction was verified

API contract patch:

- real endpoint response shape
- page/flow using the field still works
- explicit note of affected routes

Upload/media patch:

- happy path
- invalid file/input path
- read-back/detail verification
- dev-only / not production-safe limitations if applicable

## Stop and Ask for Approval Again

Stop immediately and request approval when the task touches:

- auth / authorization / session
- schema / migration
- dependency versions
- broad new endpoints
- env / secret strategy
- deployment / storage strategy
- payment / webhook
- large refactor
- production hardening affecting multiple flows

Do not use "only a small change" to bypass this gate.
