# Work Log Archive 2026-05

### 2026-05-13
- งานที่ทำ:
  - fix(web): align invoice payment mutations with browser API host and opaque slip key assertions
- ไฟล์ที่แก้:
  - `apps/web/app/invoices/create-invoice-api.ts`
  - `apps/web/app/invoices/InvoicePaymentReviewActions.tsx`
  - `apps/web/e2e/customer-payment-happy-path.spec.ts`
  - `apps/web/e2e/helpers/payment-safety-gate.ts`
  - `apps/web/e2e/invoice-create-ui.spec.ts`
  - `apps/web/e2e/invoices-ui.spec.ts`
  - `apps/web/e2e/pending-payment-review-queue.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - create invoice and payment review browser mutations now reuse localhost/127.0.0.1 host normalization used by other client payment forms
  - staff slip upload E2E now expects opaque server-generated slip object keys and asserts the key does not contain invoice id
  - targeted E2E safety gate allowlists now share `INVOICE_PAYMENT_UI_PATCH_DIRTY_PATHS`, include only the dirty files touched by this patch, and keep exact-path matching semantics
  - `apps/web/e2e/helpers/safety-gate.ts` now applies that focused patch allowlist centrally with exact-path matching so unrelated self-contained specs do not skip while this patch is dirty
  - no API auth guard, RBAC, branch scope, storage policy, schema, or payment state-transition logic changed
- หลักฐาน:
  - `git diff --check`: passed after app/test/status/shared-allowlist edits
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed before E2E allowlist edits
  - `pnpm.cmd --filter web exec tsc --noEmit`: retry after shared allowlist helper edits was blocked by approval-review timeout
  - `pnpm.cmd --filter web lint`: blocked by existing `next lint` project-dir behavior, not used as proof
  - user targeted Playwright attempt skipped 17/17 tests before allowlist update because safety gates blocked dirty files
  - `pnpm.cmd --filter web exec playwright test apps/web/e2e/invoice-create-ui.spec.ts apps/web/e2e/invoices-ui.spec.ts apps/web/e2e/customer-payment-happy-path.spec.ts apps/web/e2e/pending-payment-review-queue.spec.ts --workers=1 --reporter=list`: 17 passed, 0 failed, 0 skipped
  - full Playwright attempt before central safety-gate patch: 56 passed, 73 skipped, 3 did not run, 1 failed because unrelated specs still blocked the focused dirty paths
  - `git diff --check`: passed after central exact-path safety-gate patch
  - `pnpm.cmd --filter web exec tsc --noEmit`: retry after central exact-path safety-gate patch was blocked by approval-review timeout
  - user-run screenshot of `pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list`: 133 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no commit
  - no push
- ความเสี่ยงค้าง:
  - `invoices-ui` reported cleanup warning; fixture delete was incomplete and created users were deactivated
- next step:
  - user runs full Playwright verification with local API/Web runtime

## 2026-05-13 - Slice 4A payment E2E fixture primitives

- Extracted shared payment E2E fixture primitives into `apps/web/e2e/helpers/payment-e2e-fixture-factory.ts`.
- Reduced invoice/payment scenario helpers to scenario wiring for invoices UI, customer payment happy path, and pending payment review queue.
- Kept product/API/UI/payment behavior unchanged.
- Validation completed: `git diff --check`, web TypeScript check, context budget with HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope for Slice 4A.

## 2026-05-13 - Slice 5A line-limit inventory

- Added `scripts/check-line-limit.ps1` to inventory files over the 100-line target.
- Added opt-in `-Enforce` mode, but did not wire it into hooks/CI because 95 existing files currently exceed 100 physical lines.
- Updated `docs/agent/context-budget-rules.md` to document staged 100-line enforcement and small-slice split requirements.
- Validation completed: report-only line-limit script ran, new script is 98 physical lines, updated policy doc is 39 lines, `git diff --check` passed, context budget remains HIGH WARN 0.

## 2026-05-13 - Slice 5B-A payment fixture factory split

- Split `apps/web/e2e/helpers/payment-e2e-fixture-factory.ts` into focused payment fixture helper modules.
- Kept the original factory file as an 8-line facade so existing scenario helper imports remain unchanged.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` only to allowlist the new helper module paths.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, and full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope.

## 2026-05-13 - Slice 5B-B payment E2E helper domain folders

- Organized selected payment E2E scenario helpers into domain folders with short compatibility facades.
- Added the future E2E helper folder/facade rule to `docs/agent/context-budget-rules.md`.
- Reduced line-limit inventory from 94 to 91 over-limit files while keeping new helper modules under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 13 passed, and full Playwright E2E 133 passed.
- Residual risk: existing `invoices-ui` cleanup warning remains intentionally out of scope.

## 2026-05-13 - Slice 5C-A payment E2E spec domain move

- Moved the customer payment happy path, pending payment review queue, and invoices UI specs into payment/invoice domain folders.
- Updated payment helper safety allowlists for the moved spec paths without changing test behavior.
- Reduced line-limit inventory from 91 to 90 over-limit files by bringing the customer payment happy path spec under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, and full Playwright E2E 133 passed.
- Residual risk: `pending-payment-review-queue.spec.ts` and `invoices-ui.spec.ts` remain known legacy over-limit files for later slices.

## 2026-05-13 - Slice 5C-B payment E2E spec domain move

- Moved the customer payment page, staff payment link controls, and payment slip storage hardening specs into the payments domain folder.
- Updated payment safety allowlists for the moved spec paths without changing test behavior.
- Kept line-limit inventory at 90 over-limit files; this slice moved specs only and did not split the large legacy specs.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 12 passed, and full Playwright E2E 133 passed.
- Residual risk: the moved payment specs remain known legacy over-limit files for later split slices.

## 2026-05-13 - Slice 5C-C payment E2E spec domain move

- Moved the customer payment link API, payment intent foundation, and payment notification outbox specs into the payments domain folder.
- Updated payment safety allowlists for the moved spec paths without changing test behavior.
- Kept line-limit inventory at 90 over-limit files; this slice moved specs only and did not split the large legacy specs.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment E2E 21 passed, and full Playwright E2E 133 passed.
- Residual risk: the moved payment specs remain known legacy over-limit files for later split slices.
