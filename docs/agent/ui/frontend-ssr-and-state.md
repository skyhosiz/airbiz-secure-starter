# Frontend SSR, State, and Data-Shape Rules

Use this file for frontend, SSR, async UI, state ownership, API contract, and
privacy/list-view exposure rules. `AGENTS.md` remains the canonical entry point.

## Fetching State Must Be Clear

Every page/component that fetches data must define:

- loading state
- empty state
- error state

Do not implement only the happy path while leaving the page silent, stuck, or
showing partial fake data when requests fail or remain pending.

## Do Not Display Facts the Endpoint Does Not Return

- Do not display factual UI text from fields the endpoint does not return.
- Do not assume one endpoint has the same payload as another similar endpoint.
- If a page needs a new field, prove the current response has it or request/implement
  the smallest API patch first.

## SSR and Hydration Safety

In server-rendered or SSR-relevant render paths:

- Do not use `window`, `document`, `localStorage`, browser-only APIs, `Date.now()`,
  `new Date()`, `Math.random()`, or non-deterministic values without an explicit guard.
- Move browser-only state to client-side code when needed and explain why.
- Do not assume hydration is safe without proof.

## Post-Mutation Strategy Must Be Clear

After every mutation, explicitly choose one strategy:

1. refresh/reload from server
2. revalidate/refetch
3. optimistic update

Do not mix strategies in one change without explanation.

## State Ownership

- One important state concern should have one primary source of truth.
- Avoid duplicating state unnecessarily.
- Do not mirror props into local state without a reason.
- If local state exists for draft/editing, state which value is the source of truth.
- Avoid global state unless there is proven need.
- Do not create derived state when it can be safely computed during render.

## API Contract and Data-Shape Extension

- UI must not guess payload shape.
- If list/detail endpoint names are similar, do not assume identical shapes.
- If UI needs a field, prove it from code path or real response.
- Prefer the narrowest extension of an existing endpoint before adding a new endpoint.
- Add only necessary fields.
- Do not expand payloads for speculative future use.
- If a new field has privacy/security risk, explain it before patching.

## Privacy, Logging, and List-View Exposure

- List views must expose only data needed for the role/use case.
- Do not add fields to list views just because the frontend can call them easily.
- Do not log tokens, sessions, cookies, secrets, or excessive PII.
- If response/body evidence is needed, mask personal data first.
- UI summaries/evidence must not leak data beyond the viewer's role/use case.
