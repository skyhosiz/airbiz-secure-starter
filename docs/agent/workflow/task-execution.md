# Task Execution Workflow

Use this file for task flow, scope control, local verification, environment handling,
and user-agent collaboration rules. `AGENTS.md` remains the canonical entry point.

## Required Reading Before Any Change

Before changing files, read at least:

1. `AGENTS.md`
2. Files explicitly named by the user
3. Files directly involved in the flow
4. Related schema, DTO, controller, service, page, or component files
5. Related README/docs when present

For backend work, read the controller, service, related DTO/validation, and
`prisma/schema.prisma` if database behavior is involved.

For frontend work, read the related page/component, real API call site, route, and
types/interfaces actually used by the page.

Do not edit from guessed structure.

## Mandatory Pre-Change Summary

Before editing files, summarize:

1. Current architecture: files, request/response path, routes/pages/components/services
2. Verified local status: what is checked, what is not checked, compile/runtime/smoke state
3. Current risks: breakage risk, scope risk, security/data consistency risk
4. Safest next step: smallest useful change and why it is safest
5. Files to change: file list, reason, and risk per file

Do not edit before this summary is complete unless the user explicitly defines a
different emergency process.

## Scope Control

Keep changes as small, reversible, and verifiable as possible.

Allowed without extra approval when already in scope:

- Point logic in the approved scope
- Small UI/UX patches in an existing flow
- Small types/interfaces/components directly supporting the task
- Small read-only endpoint changes when necessary and explained first

Must request approval before touching:

- auth, authorization, or session
- schema or migration
- dependency versions
- lint/build/test config
- payment or webhook
- secret/env strategy
- deployment
- broad new endpoints
- large refactors
- behavior changes to existing routes that affect multiple flows

If the task reaches these areas, stop and ask for approval.

## Compile vs Runtime vs Smoke Test

Keep these separate:

- Compile: TypeScript/build/lint passes
- Runtime: API/web starts, env exists, ports are open
- Smoke test: real request/page/content/interaction proves behavior

Do not treat compile success as runtime success. Do not treat route logs as smoke
test success.

## Long-Running Command Policy

Do not automatically run long-running commands:

- `pnpm dev`
- `pnpm dev:api`
- `pnpm dev:web`
- `next dev`
- `nest start --watch`
- browser automation that waits on a running server
- any command that naturally stays open

Instead, provide commands for the user to run. Prefer commands that finish quickly,
such as `tsc --noEmit`, `Invoke-RestMethod`, `Invoke-WebRequest`, `git diff`,
`Select-String`, `Format-Table`, and `ConvertTo-Json`.

If runtime testing is needed, state clearly how to start DB/API/Web, which env is
needed, what URL to open, what should be seen, and where to inspect failures.

## Environment Policy

If a command or feature depends on env, state which env is required and which side
uses it.

Examples:

- API requires `DATABASE_URL`
- Web does not need `DATABASE_URL` when it calls the API
- Web may use `NEXT_PUBLIC_API_URL` or fallback behavior

Do not call the system broken when the issue may be missing env.

## Local Verification Mode

The default mode for this project is that the user runs local runtime.

Agent responsibilities:

- Read code
- Analyze architecture
- Summarize risks
- Edit code/docs
- Summarize diff
- Provide short PowerShell-first verification commands
- Interpret user-provided output

User responsibilities:

- Start DB/API/Web
- Set env
- Open browser
- Run PowerShell smoke tests
- Send output/screenshots back

Do not take over long-running runtime processes.

## Preferred Collaboration Sequence

1. Read relevant files
2. Summarize architecture, verified status, risks, and safest next step
3. Summarize files to change
4. Wait for approval unless the user has explicitly allowed continuation
5. Edit
6. Summarize diff
7. Provide verification commands for the user
8. Check verification preflight: object exists, fields exist, URLs are complete
9. Let the user send results
10. Summarize pass/fail from evidence

Do not skip sequence steps unless the user explicitly changes the process for the
current task.

## Absolute Rule for Runtime Proof

If long-running commands, env runtime, or browser interaction are material to proof:

- The agent must not claim verification was completed
- The user must run it
- The agent summarizes commands and interprets results only
