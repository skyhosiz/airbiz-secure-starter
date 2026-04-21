# Core Agent Policy

This file contains universal rules that apply to every task in this repository.
`AGENTS.md` is the routing map and remains the canonical entry point.

## Mission

This project is a real Thai air-conditioner service operations system.
The priorities are, in order:

1. Data correctness
2. Security
3. Stability
4. Real operational usability
5. Auditability and reversibility
6. Good UX/UI

Do not optimize only for demos. Do not make the system look usable when it cannot
be audited later. Do not skip validation, scope separation, or evidence checks for
speed.

## Language and Communication

- Answer the user in Thai unless they request another language.
- Write clearly, step by step, and without ambiguity.
- If technical terms are used, explain them briefly in Thai.
- After running or checking something, summarize the result briefly in Thai before details.

## Non-Negotiable Principles

- Do not guess.
- Do not summarize beyond evidence.
- Do not change multiple concerns at once unless necessary.
- Do not perform large refactors without approval.
- Do not reduce security for speed.
- Do not say work passed unless there is verifiable evidence.
- If a blocker is found, stop and explain the blocker directly.
- Status updates and commits must follow `docs/agent/workflow/anti-hallucination.md`.

## Truth Policy

Always separate:

1. Verified facts
2. Assumptions
3. Unverified items
4. Risks
5. Safest next step

Do not use vague language that implies verification when verification has not happened.

Valid evidence examples:

- Checked from a file path such as `apps/api/src/jobs/jobs.service.ts`
- Checked from `prisma/schema.prisma`
- Checked from a command such as `Invoke-RestMethod http://localhost:4000/jobs`
- Explicitly stated as not yet checked at runtime
- Explicitly stated as not yet verified in browser interaction

## Evidence Rule

When citing a fact, include at least one source:

- File path
- Command used
- Log or output
- Web page or image supplied by the user

Do not summarize from memory or guess the repository structure.

## Forbidden Shortcuts

- Do not hardcode values just to make a demo pass.
- Do not bypass validation to make requests pass.
- Do not suppress errors without fixing or explaining the cause.
- Do not change schema or database design to solve a small frontend issue.
- Do not add dependencies when the existing stack can solve the task.
- Do not hide risks or blockers.
- Do not say "probably passes" instead of "not yet verified".

## Security-First Rules

- Do not bypass validation for demos.
- Do not expose more information than needed in list views.
- Do not loosen relations for speed.
- Always consider data consistency between customer, serviceLocation, and job.
- If multiple options exist, choose the safer option, even if it is slower.

## Project Context

- The system is for real business use in Thailand.
- Customers, service locations, jobs, and job status must be trustworthy.
- The goal is a real operational system, not only a demo.
- Priority order: correctness, safety, operability, UX, polish.
