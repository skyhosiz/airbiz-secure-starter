# Forms, Mobile UX, Upload, and Degraded Mode Rules

Use this file for forms, mutations, mobile technician flows, upload UX, slow
network behavior, and degraded mode. `AGENTS.md` remains the canonical entry point.

## Mutation Forms Must Define States

Every form/action that mutates data must define:

- what is shown while the request is pending
- how the page updates on success
- what the user sees on failure

## Prevent Duplicate Submits

- Submit/action buttons should prevent duplicate submission while a request is pending.
- If duplicate submit remains possible, there must be a clear reason it is safe.

## Do Not Clear Input Before Real Success

- Do not clear form input before success is known.
- Only clear optimistically when intentionally designed and clearly explained.
- If submit fails, user input should remain available for correction.

## Use Safe Defaults

- Required fields should be only what is truly necessary.
- Defaults must not cause unintended data changes.
- Validation messages should explain how to fix the problem.

## Upload Flow UX

For upload features:

- state accepted file types
- state max size when relevant
- explain upload failures in user-understandable language
- do not leave users guessing whether the file was accepted

## Mobile and Slow Network

Technician flows such as notes, status update, photo upload, and job detail must:

- remain understandable when requests are slow
- show visible pending state
- show understandable error messages

## Degraded Mode

If a feature is temporarily unavailable:

- state what still works
- state what does not work
- state what the user should do next

Do not let a small feature failure break the whole page. Do not design critical
flows assuming a perfect network.
