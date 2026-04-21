# E2E and Flaky Test Rules

Use this file when creating, fixing, or interpreting Playwright/E2E tests.
`AGENTS.md` remains the canonical entry point.

## Mutating E2E Tests Need Preflight

Every E2E test that mutates real data must first prove:

- where the sample object comes from
- whether relations are valid
- whether fields used by the test exist in the response

## Reset or Setup Before Testing

If a test can fail because previous state remains, reset/setup through API or
fixture before opening the page.

Do not rely on test data being empty or unchanged.

## Assertions Must Follow Real Data or Checked Code Paths

- Do not assert text/fields from guesses.
- If text depends on real data, read real data first or inspect the render code path.
- For read-only detail pages, prefer preflight through the real API and assertions
  based on the real payload.

## Separate App Failures from Test Failures

When tests fail, apply the failure interpretation rules from
`docs/agent/testing/verification-rules.md`.

Do not call the app broken if preflight is invalid, test data is wrong, or the test
attempts to mock a server-side fetch path that Playwright cannot intercept.

## SSR Mocking Caveat

For SSR/Server Component fetches, Playwright `page.route()` intercepts browser/page
requests and may not cover server-side `fetch()` from the Next server. Do not write
or keep an E2E test that depends on this unless the architecture is explicitly set
up to support it.
