# Work Log Archive 2026-05

## 2026-05-14 - Slice 5C-D-L invoices UI spec split

- Split `apps/web/e2e/invoices/invoices-ui.spec.ts` into a 39-line spec shell and `apps/web/e2e/helpers/invoices-ui-fixture/cases.ts`.
- Updated dirty-path safety metadata with the exact helper path required for the invoices UI helper split.
- Reduced line-limit inventory from 79 to 78 over-limit files while keeping the new helper under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused invoices UI E2E 7 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- Existing `invoices-ui` cleanup warning appeared during focused E2E and remained intentionally unchanged.
- No product/API/UI/payment behavior, cleanup behavior/order, auth/RBAC, branch scope, slip upload behavior, verify/reject behavior, invoice PAID/ISSUED semantics, or protected slip file behavior changed.

## 2026-05-14 - Slice 5C-D-M MFA setup UI spec split

- Split `apps/web/e2e/mfa-setup-ui.spec.ts` into a 27-line spec shell and focused helper modules under `apps/web/e2e/helpers/mfa-setup-ui/`.
- Updated dirty-path safety metadata with the exact helper path required for the MFA setup UI helper split.
- Reduced line-limit inventory from 78 to 77 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused MFA setup UI E2E 4 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/auth/MFA behavior, TOTP behavior, browser storage assertion, cookie/session behavior, role access behavior, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-N MFA recovery codes spec split

- Split `apps/web/e2e/mfa-recovery-codes.spec.ts` into a 32-line spec shell and focused helper modules under `apps/web/e2e/helpers/mfa-recovery-codes/`.
- Updated dirty-path safety metadata with the exact helper path required for the MFA recovery codes helper split.
- Reduced line-limit inventory from 77 to 76 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused MFA recovery codes E2E 5 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- Existing `invoices-ui` cleanup warning appeared during full E2E, but the suite completed successfully.
- No product/API/UI/auth/MFA behavior, recovery-code one-time use, hashing assertions, reset-required priority, cookie/session behavior, dispatcher/technician login behavior, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-O reset-required auth spec split

- Split `apps/web/e2e/reset-required-auth.spec.ts` into a 30-line spec shell and focused helper modules under `apps/web/e2e/helpers/reset-required-auth/`.
- Updated dirty-path safety metadata with exact reset-required auth helper paths only.
- Reduced line-limit inventory from 76 to 73 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused reset-required auth E2E 5 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/auth behavior, reset-required session/cookie behavior, stale-session rejection, reset completion semantics, audit metadata assertions, dispatcher/technician login behavior, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-P MFA TOTP auth spec split

- Split `apps/web/e2e/mfa-totp-auth.spec.ts` into a 38-line spec shell and focused helper modules under `apps/web/e2e/helpers/mfa-totp-auth/`.
- Updated dirty-path safety metadata with the exact helper path required for the MFA TOTP auth helper split.
- Reduced line-limit inventory from 73 to 72 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused MFA TOTP auth E2E 7 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- Agent focused E2E skipped because `DATABASE_URL` was missing and is not counted as a pass.
- No product/API/UI/auth/MFA behavior, encrypted TOTP secret behavior, session/cookie behavior, browser storage assertion, reset-required priority, dispatcher/technician login behavior, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-Q invoices API auth spec split

- Split `apps/web/e2e/invoices-api-auth.spec.ts` into a 38-line spec shell and focused helper modules under `apps/web/e2e/helpers/invoices-api-auth/`.
- Updated dirty-path safety metadata with the exact helper path required for the invoices API auth helper split.
- Reduced line-limit inventory from 72 to 71 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused invoices API auth E2E 7 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- Agent focused E2E skipped because `DATABASE_URL` was missing and is not counted as a pass.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, payment slip submission, verify/reject behavior, invoice PAID/ISSUED semantics, or cleanup fallback changed.

## 2026-05-14 - E2E domain organization checkpoint

- Moved the remaining root-level E2E specs into domain folders under `apps/web/e2e/` without changing test bodies or assertions.
- Added `apps/web/e2e/README.md` for domain navigation and `docs/agent/line-limit-debt-register.md` for the remaining 70 over-limit files.
- Persisted permanent file-size/readability defaults in `docs/agent/context-budget-rules.md`.
- Updated exact dirty-path safety metadata paths for moved specs without adding broad allowlists.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only with over-limit 70, context budget HIGH WARN 0, auto-cleanup report-only, and Playwright test discovery listing 133 tests in 41 files.
- Agent full E2E runtime is not counted because this shell lacks local database/auth environment.
- No product/API/UI/auth/payment behavior, E2E test semantics, or payment safety invariants changed.

## 2026-05-14 - Pilot readiness docs audit

- Updated README, current status, and staging plan to reflect the public `/pay/[token]` foundation, public slip upload by token, controlled pilot direction, and remaining deployment gates.
- Added `docs/pilot-readiness-gate-audit.md` for pilot gates, do-not-claim boundaries, and next safest product phase.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only with over-limit 69, context budget HIGH WARN 0, and auto-cleanup report-only.
- No product/API/UI/auth/RBAC/payment behavior, E2E assertions, Prisma schema, migration, LINE sending, OCR, gateway, bank API, auto-paid behavior, or public SaaS registration changed.

## 2026-05-14 - Pilot Gate A deployment decision docs

- Added `docs/pilot-deployment-gate.md` for the controlled pilot topology and access restriction decision.
- Recommended a private single VPS + Docker Compose pilot behind HTTPS while keeping `/pay/[token]` token-only and scoped.
- Documented CORS, cookie/session, secrets/env, real-data separation, do-not-claim boundaries, and open pilot risks.
- No product/API/UI/auth/RBAC/payment behavior, deployment config, Prisma schema, migration, LINE sending, OCR, gateway, bank API, auto-paid behavior, or public SaaS registration changed.

## 2026-05-14 - Pilot Gate B backup restore decision docs

- Added `docs/pilot-backup-restore-gate.md` for backup scope, restore drill target, data separation, secrets handling, and upload evidence backup requirements.
- Documented that PostgreSQL backup alone is insufficient because `UPLOAD_LOCAL_DIR` stores payment slips and job photos outside the database.
- Kept this as a docs-only runbook decision; no backup scripts, deployment config, product behavior, Prisma schema, migrations, LINE, OCR, gateway, bank API, auto-paid behavior, or public SaaS registration changed.

## 2026-05-14 - Pilot Gate C secrets env checklist docs

- Added `docs/pilot-secrets-env-gate.md` for required env names, local/staging/pilot separation, secret handling, domain/CORS/cookie gates, and upload storage env requirements.
- Added the missing `MFA_TOTP_ENCRYPTION_KEY` placeholder to `.env.example` because API boot validation requires it.
- Kept this docs/sample-only; no runtime behavior, CORS, cookies, deployment config, Prisma schema, migrations, LINE, OCR, gateway, bank API, auto-paid behavior, or public SaaS registration changed.

## 2026-05-14 - Pilot Gate D upload storage decision docs

- Added `docs/pilot-upload-storage-gate.md` for persistent private upload root requirements, DB object-key coupling, backup/restore scope, and pilot access-control boundaries.
- Updated `.env.example` so `UPLOAD_LOCAL_DIR` is a shared local upload root for `payment-slips/` and `job-photos/`.
- Kept this docs/sample-only; no runtime upload behavior, object storage adapter, CORS, auth, payment behavior, Prisma schema, migrations, LINE, OCR, gateway, bank API, auto-paid behavior, or public SaaS registration changed.
