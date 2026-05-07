# Testing and Verification Rules

ไฟล์นี้เป็น compatibility summary สำหรับ testing/verification
กฎ testing/verification ถูกย้ายไปที่:

- `docs/agent/testing/verification-rules.md`
- `docs/agent/testing/e2e-rules.md`
- `docs/agent/testing/release-gates.md`

ให้ใช้ไฟล์ใหม่เป็นแหล่งอ้างอิงหลัก

## Senior Verification Guardrails

- Tests that skip are not proof of correctness.
- A passing runner with 0 tests run or skipped tests is not runtime proof.
- For protected features, E2E should cover unauthenticated behavior, unauthorized role behavior, authorized role behavior, branch/tenant isolation และ important filters/date/status behavior.
- Prefer self-contained E2E fixtures.
- Do not depend on seed credentials.
- Do not print env values or secrets during preflight.
- Report exact command results as passed, failed, skipped, blocked หรือ not attempted.
- If shared auth/jobs/security helpers are touched, run relevant regression tests.
- Large E2E specs should not be split only because they exceed a line threshold.
- E2E helper extraction requires a separate focused refactor plan and must preserve runtime proof.

Before commit, prefer:

- `pnpm.cmd --filter api build`
- `pnpm.cmd --filter web exec tsc --noEmit`
- focused Playwright spec when UI/API behavior changes
- `git diff --check`
- `git status --short`
