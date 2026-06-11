# บันทึกงาน

- docs: sync current status baseline to 9053ecb (stale f077eebaa -> 9053ecbdd; docs-only; no source/tests/secrets/audit/E2E/deploy)

หมายเหตุ archive:
- historical dated sections are archived under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- active log keeps the template and recent/current work items only.

กติกา:
- ไฟล์นี้เป็น append-only log สำหรับ active/recent work
- ให้เพิ่ม entry ใหม่ท้ายไฟล์เมื่อจบแต่ละก้อนงาน
- ห้ามใช้ docs 01–09 แทนไฟล์นี้
- ถ้างานยังไม่จบ ห้ามลงว่าเสร็จแล้ว

## Template Entry

### YYYY-MM-DD HH:mm
- งานที่ทำ:
- ไฟล์ที่แก้:
  - `path/to/file`
- ผลลัพธ์:
- หลักฐาน:
  - ไฟล์:
  - คำสั่ง:
  - output/log:
- สิ่งที่ยังไม่ได้ทำ:
- next step:

---
### 2026-05-12
- งานที่ทำ:
  - started R6 docs-only context hygiene cleanup for status docs
- ไฟล์ที่แก้:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
  - `docs/status/archive/2026-05.md`
- ผลลัพธ์:
  - archived older active work-log sections into the existing May 2026 archive line-preserving
  - compacted active work-log intent to keep only template and current/recent work
  - planned current-status compaction to current snapshot only
  - no app/API/schema/UI/prisma/test behavior change is included
- หลักฐาน:
  - `git diff --check`: passed with line-ending warning for `docs/status/archive/2026-05.md`
  - `scripts/check-context-budget.ps1`: passed warning-only with `docs/status/current-status.md` at 65 lines and `docs/status/work-log.md` at 44 lines
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `git status --short`: docs-only changes
- สิ่งที่ยังไม่ได้ทำ:
  - no commit
  - no push
- next step:
  - review R6 docs-only diff before commit approval

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): extract reset-required auth e2e helpers
- ไฟล์ที่แก้:
  - `apps/web/e2e/reset-required-auth.spec.ts`
  - `apps/web/e2e/helpers/reset-required-auth.ts`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - extracted reset-required auth, cookie, and audit assertion helpers
  - reduced `reset-required-auth.spec.ts` from 1126 to 719 lines
  - setup/cleanup graph and fixture graph unchanged
  - no app/API/schema/UI/prisma/script/package changes
- หลักฐาน:
  - `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`: 5 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused test refactor

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): extract reset-required auth fixture helpers
- ไฟล์ที่แก้:
  - `apps/web/e2e/reset-required-auth.spec.ts`
  - `apps/web/e2e/helpers/reset-required-auth-fixtures.ts`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - extracted reset-required fixture types, credential readers, identity builders, role enum check, and explicit user fixture helper
  - reduced `reset-required-auth.spec.ts` from 719 to 626 lines
  - setup/cleanup graph and fixture graph order unchanged
  - no app/API/schema/UI/prisma/script/package changes
- หลักฐาน:
  - `pnpm.cmd --filter web exec playwright test e2e/reset-required-auth.spec.ts --workers=1 --reporter=list`: 5 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused fixture helper extraction

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): dedupe reminders api auth assertions
- ไฟล์ที่แก้:
  - `apps/web/e2e/reminders-api-auth.spec.ts`
  - `docs/status/work-log.md`
  - `docs/status/current-status.md`
- ผลลัพธ์:
  - added local pure assertion helpers for dry-run envelope, sanitized output, and reminder recipient checks
  - reduced duplicated reminders dry-run envelope, sanitized-output, and recipient assertions
  - reduced `reminders-api-auth.spec.ts` context-budget count from 738 to 734 lines
  - fixture graph, cleanup graph, setupState, beforeAll/afterAll, all 4 tests, role coverage, branch-scope, and exclusion assertions unchanged
  - no app/API/schema/UI/prisma/script/package changes
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check origin/main..HEAD`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/reminders-api-auth.spec.ts --workers=1 --reporter=list`: 4 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - push clean branch and open reminders-only PR after cherry-pick completes

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): reuse shared jobs API auth E2E helpers
- ไฟล์ที่แก้:
  - `apps/web/e2e/jobs-api-auth.spec.ts`
  - `docs/status/work-log.md`
  - `docs/status/current-status.md`
- ผลลัพธ์:
  - reused existing safety-gate and self-contained fixture helpers
  - removed duplicated local safety gate, Prisma client, password hash, suffix, and credential primitives
  - reduced `jobs-api-auth.spec.ts` context-budget count from 784 to 673 lines
  - HIGH WARN remains 0
  - setup/cleanup graph, fixture graph, all 7 tests, and branch-scope assertions unchanged
  - no app/API/schema/UI/prisma/script/package changes
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check origin/main..HEAD`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/jobs-api-auth.spec.ts --workers=1 --reporter=list`: 7 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - push clean jobs branch and open jobs-only PR after cherry-pick completes

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): reuse customer payment link e2e primitives
- ไฟล์ที่แก้:
  - `apps/web/e2e/customer-payment-link-api.spec.ts`
  - `docs/status/work-log.md`
  - `docs/status/current-status.md`
- ผลลัพธ์:
  - reused existing self-contained fixture primitives for Prisma client creation, password hashing, unique suffix creation, and login credential type
  - removed duplicated local primitive definitions from `customer-payment-link-api.spec.ts`
  - direct file count changed from 792 to 759 lines
  - context-budget count for `customer-payment-link-api.spec.ts` is 668 lines
  - HIGH WARN remains 0
  - fixture graph, cleanup graph, beforeAll/afterAll, all tests, auth/RBAC assertions, branch-scope assertions, public payload forbidden-field assertions, token secrecy assertions, slip upload assertions, invoice status assertions, and staff verify behavior assertions unchanged
  - no app/API/schema/UI/prisma/script/package behavior changes
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/customer-payment-link-api.spec.ts --workers=1 --reporter=list`: 9 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused customer payment link API E2E primitive reuse

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): reuse payment intent e2e primitives
- ไฟล์ที่แก้:
  - `apps/web/e2e/payment-intent-foundation.spec.ts`
  - `docs/status/work-log.md`
  - `docs/status/current-status.md`
- ผลลัพธ์:
  - reused existing self-contained fixture primitives
  - removed duplicated local Prisma client, password hash, suffix, and credential primitives
  - direct file count changed from 767 to 734 lines
  - context-budget count changed from 676 to 650 lines
  - HIGH WARN remains 0
  - no cleanup graph, assertion, or payment behavior changes
  - no app/API/schema/UI/prisma/script/package changes
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/payment-intent-foundation.spec.ts --workers=1 --reporter=list`: 6 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused payment intent E2E primitive reuse

---
### 2026-05-12
- งานที่ทำ:
  - chore(test): reuse invoices api auth e2e primitives
- ไฟล์ที่แก้:
  - `apps/web/e2e/invoices-api-auth.spec.ts`
  - `docs/status/work-log.md`
  - `docs/status/current-status.md`
- ผลลัพธ์:
  - reused existing self-contained fixture primitives: `createPrismaClient`, `hashPassword`, `type LoginCredentials`, and `uniqueSuffix`
  - removed duplicated local primitive definitions
  - removed unused `join` and `argon2` imports
  - kept `randomBytes` because fixture phone generation still uses it
  - direct file count changed from 738 to 706 lines
  - context-budget count changed from 651 to 626 lines
  - HIGH WARN remains 0
  - no fixture graph, cleanup graph, cleanup order, tests, auth/RBAC/branch-scope/payment assertions changed
  - no app/API/schema/UI/prisma/script/package changes
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=180, WARN=13, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/invoices-api-auth.spec.ts --workers=1 --reporter=list`: 7 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused invoices API auth E2E primitive reuse

---
### 2026-05-12
- งานที่ทำ:
  - feat(payment): surface pending review operational flags
- ไฟล์ที่แก้:
  - `apps/web/app/payments/review/page.tsx`
  - `apps/web/e2e/pending-payment-review-queue.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - added display-only staff triage flags for duplicate pending payment evidence, payment amount mismatch, and missing or expired active PaymentIntent/reference metadata
  - flags are UI-derived from existing pending review queue data; no API/schema/prisma/package changes
  - verify/reject behavior, branch scope, invoice/payment/PaymentIntent state transitions, and manual-review-first behavior unchanged
  - no auto-verify, auto-reject, auto-paid, auto-reconcile, real LINE sending, or NotificationEvent delivery-proof behavior added
  - direct line counts: `apps/web/app/payments/review/page.tsx` 139 -> 207, `apps/web/e2e/pending-payment-review-queue.spec.ts` 495 -> 592
  - context-budget summary: OK=179, WARN=14, HIGH WARN=0
  - `apps/web/e2e/pending-payment-review-queue.spec.ts` is WARN at 592 context-budget lines, but not HIGH WARN
  - `v1.0.0-demo` was not moved
- หลักฐาน:
  - `git diff --check`: passed
  - `pnpm.cmd --filter web exec tsc --noEmit`: passed
  - `scripts/check-context-budget.ps1`: OK=179, WARN=14, HIGH WARN=0
  - `scripts/auto-cleanup.ps1`: passed report-only
  - `pnpm.cmd --filter web exec playwright test e2e/pending-payment-review-queue.spec.ts --workers=1 --reporter=list`: 5 passed, 0 failed, 0 skipped
  - `pnpm.cmd --filter web exec playwright test e2e/invoices-api-auth.spec.ts --workers=1 --reporter=list`: 7 passed, 0 failed, 0 skipped
  - `pnpm.cmd --filter web exec playwright test e2e/customer-payment-link-api.spec.ts --workers=1 --reporter=list`: 9 passed, 0 failed, 0 skipped
  - `pnpm.cmd --filter web exec playwright test e2e/payment-intent-foundation.spec.ts --workers=1 --reporter=list`: 6 passed, 0 failed, 0 skipped
- สิ่งที่ยังไม่ได้ทำ:
  - no push
- next step:
  - commit the focused payment review operational flags slice

---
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

## 2026-05-13 - Slice 5C-D-A customer payment link API spec split

- Split `apps/web/e2e/payments/customer-payment-link-api.spec.ts` into a short spec shell and focused helper modules under `apps/web/e2e/helpers/customer-payment-link-api/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` only to allowlist the new helper module paths.
- Reduced line-limit inventory from 90 to 89 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused customer payment link API E2E 9 passed, and full Playwright E2E 133 passed.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, or payment state semantics changed.

## 2026-05-13 - Slice 5C-D-B payment intent foundation spec split

- Split `apps/web/e2e/payments/payment-intent-foundation.spec.ts` into a 42-line spec shell and focused helper modules under `apps/web/e2e/helpers/payment-intent-foundation/`.
- Reduced line-limit inventory from 89 to 88 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, and focused payment intent foundation E2E 6 passed from the user shell.
- Full Playwright suite attempt before commit confirmed the target spec passed 6/6, but unrelated specs safety-gated on the dirty new helper folder and the full suite did not pass in that dirty state.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, or payment state semantics changed.

## 2026-05-13 - Slice 5C-D-C payment notification outbox spec split

- Split `apps/web/e2e/payments/payment-notification-outbox.spec.ts` into a 42-line spec shell and focused helper modules under `apps/web/e2e/helpers/payment-notification-outbox/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with the exact dirty path `apps/web/e2e/helpers/payment-notification-outbox`.
- Reduced line-limit inventory from 88 to 87 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, and focused payment notification outbox E2E 6 passed from the user shell.
- Full Playwright suite is not claimed in this entry because the agent environment missed required DB/auth env values and the final prompt still contained the placeholder `<PASTE FULL E2E RESULT HERE>` instead of a pasted full-suite result.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, NotificationEvent/outbox semantics, or payment state semantics changed.

## 2026-05-13 - Slice 5C-D-D customer payment page spec split

- Split `apps/web/e2e/payments/customer-payment-page.spec.ts` into a short spec shell and focused helper modules under `apps/web/e2e/helpers/customer-payment-page/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with the exact dirty path `apps/web/e2e/helpers/customer-payment-page`.
- Reduced line-limit inventory from 87 to 86 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused customer payment page E2E 4 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, public payment page behavior, or payment state semantics changed.

## 2026-05-13 - Slice 5C-D-E staff payment link controls spec split

- Split `apps/web/e2e/payments/staff-payment-link-controls.spec.ts` into a 34-line spec shell and focused helper modules under `apps/web/e2e/helpers/staff-payment-link-controls/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with the exact dirty path `apps/web/e2e/helpers/staff-payment-link-controls`.
- Reduced line-limit inventory from 86 to 85 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused staff payment link controls E2E 5 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, staff payment link behavior, or payment state semantics changed.

## 2026-05-13 - Slice 5C-D-F payment slip storage hardening spec split

- Split `apps/web/e2e/payments/payment-slip-storage-hardening.spec.ts` into a 26-line spec shell and focused helper modules under `apps/web/e2e/helpers/payment-slip-storage-hardening/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with the exact dirty path `apps/web/e2e/helpers/payment-slip-storage-hardening`.
- Reduced line-limit inventory from 85 to 84 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused payment slip storage hardening E2E 3 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, cleanup order, slip storage hardening behavior, or payment state semantics changed.

## 2026-05-14 - Slice 5C-D-G reminders API auth spec split

- Split `apps/web/e2e/reminders-api-auth.spec.ts` into a 37-line spec shell and focused helper modules under `apps/web/e2e/helpers/reminders-api-auth/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with exact dirty paths for `apps/web/e2e/reminders-api-auth.spec.ts` and `apps/web/e2e/helpers/reminders-api-auth`.
- Reduced line-limit inventory from 84 to 83 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused reminders API auth E2E 4 passed, and full Playwright suite 133 passed from the user shell.
- Existing `invoices-ui` cleanup warning appeared during full E2E, but the suite completed successfully.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, reminder dry-run behavior, invoice/job reminder behavior, or sanitized-recipient behavior changed.

## 2026-05-14 - Slice 5C-D-H jobs API auth spec split

- Split `apps/web/e2e/jobs-api-auth.spec.ts` into a 38-line spec shell and focused helper modules under `apps/web/e2e/helpers/jobs-api-auth/`.
- Updated `apps/web/e2e/helpers/payment-safety-gate.ts` with exact dirty paths for `apps/web/e2e/jobs-api-auth.spec.ts` and `apps/web/e2e/helpers/jobs-api-auth`.
- Reduced line-limit inventory from 83 to 82 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused jobs API auth E2E 7 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, auth/RBAC, dispatcher/technician behavior, branch scope, create/read/update/status semantics, or Branch A/B isolation changed.

## 2026-05-14 - Slice 5C-D-I reports service jobs summary spec split

- Split `apps/web/e2e/reports-service-jobs-summary.spec.ts` into a 34-line spec shell and focused helper modules under `apps/web/e2e/helpers/reports-service-jobs-summary/`.
- Updated dirty-path safety metadata with exact paths required for the reports service jobs summary helper split.
- Reduced line-limit inventory from 82 to 81 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused reports service jobs summary E2E 6 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, auth/RBAC, branch scope, reports summary counts, status/date filters, dispatcher UI summary, technician access-denied behavior, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-J invoice create UI spec split

- Split `apps/web/e2e/invoice-create-ui.spec.ts` into a 26-line spec shell and focused helper modules under `apps/web/e2e/helpers/invoice-create-ui/`.
- Updated dirty-path safety metadata with the exact helper path required for the invoice create UI helper split.
- Reduced line-limit inventory from 81 to 80 over-limit files while keeping every new helper module under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused invoice create UI E2E 4 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- Existing `invoices-ui` cleanup warning appeared during full E2E, but the suite completed successfully.
- No product/API/UI/payment behavior, auth/session fixture behavior, owner/dispatcher invoice creation UI assertions, or cleanup fallback changed.

## 2026-05-14 - Slice 5C-D-K pending payment review queue spec split

- Split `apps/web/e2e/payments/pending-payment-review-queue.spec.ts` into a 46-line spec shell and `apps/web/e2e/helpers/pending-payment-review-queue/cases.ts`.
- Updated dirty-path safety metadata with the exact helper path required for the pending payment review queue helper split.
- Reduced line-limit inventory from 80 to 79 over-limit files while keeping the new helper under 100 physical lines.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only, context budget HIGH WARN 0, auto-cleanup report-only, focused pending payment review queue E2E 5 passed from the user shell, and full Playwright suite 133 passed from the user shell.
- No product/API/UI/payment behavior, branch scope, protected slip file behavior, manual-review-first payment state, or verify/reject path behavior changed.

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

## 2026-05-15 - Current status sync after Gate D

- Updated `docs/status/current-status.md` to match `main` at `e348eab Add pilot upload storage gate`.
- Recorded Gate A/B/C/D as merged and kept Pilot Gate E as discovery-only next work.
- Kept this docs-only; no product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, or public launch work changed.

## 2026-05-15 - Pilot Gate E monitoring incident docs

- Added `docs/pilot-monitoring-incident-gate.md` for controlled pilot monitoring targets, incident channels, severity rules, critical-flow response, and log handling boundaries.
- Documented that current `/health` is shallow app health only and does not prove database, upload storage, migration, or dependency health.
- Kept this docs-only; no monitoring runtime, alerting code, deployment config, product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, Gate E implementation, or public launch work changed.

## 2026-05-15 - Pilot Gate F operator guide docs

- Added `docs/pilot-operator-guide.md` as a one-page controlled pilot guide for owner/admin/staff workflows, manual payment review, incident handling, and do-not-claim boundaries.
- Updated `docs/status/current-status.md` to baseline Gate F on `main` at `9f5e2f2 Add pilot monitoring incident gate`.
- Kept this docs-only; no product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, monitoring implementation, public launch work, or product feature work changed.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only with over-limit 69, context budget WARN 1 and HIGH WARN 0, and auto-cleanup report-only.

## 2026-05-15 - Pilot Gate G staging smoke checklist docs

- Added `docs/pilot-staging-smoke-checklist.md` for controlled pilot rehearsal checks across login/RBAC, customer/job, invoice, public payment link, slip upload, staff review, dashboard/report, backup/storage, and incident readiness.
- Updated `docs/status/current-status.md` to baseline Gate G on `main` at `e04e7ee Add pilot operator guide`.
- Kept this docs-only; no product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, public launch work, or product feature work changed.
- Validation completed: `git diff --check`, web TypeScript check, `scripts/check-line-limit.ps1` report-only with over-limit 69, context budget WARN 1 and HIGH WARN 0, and auto-cleanup report-only.

## 2026-05-15 - Current status sync after Gate G

- Updated `docs/status/current-status.md` to match `main` at `384801b Add pilot staging smoke checklist`.
- Recorded Pilot Gate A-G as complete and kept controlled pilot rehearsal as the next safest step with demo-like data only.
- Kept this docs-only; no product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, product feature work, or public launch work changed.

## 2026-05-15 - Current status sync after rehearsal discovery

- Updated `docs/status/current-status.md` to match `main` at `8aac956 Sync current status after pilot gate G`.
- Recorded that controlled pilot rehearsal discovery is complete and the rehearsal plan is ready for demo-like data only.
- Kept this docs-only; no rehearsal run, product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, product feature work, or public launch work changed.

## 2026-05-15 - Pilot rehearsal result template docs

- Added `docs/pilot-rehearsal-result-template.md` for pass/fail/skipped notes, evidence, stop conditions, payment state, upload/storage, incident owner, follow-up, and real-data approval defaulting to no.
- Updated `docs/status/current-status.md` to point the next rehearsal step at the result template.
- Kept this docs-only; no rehearsal run, product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, product feature work, or public launch work changed.

## 2026-05-15 - UI-1 Airbiz design docs and token scaffold

- Added original Airbiz UI direction and component organization docs plus an unimported design token scaffold.
- Updated `docs/status/current-status.md` for the UI-1 docs/token scope.
- Kept this docs/token-only; no existing pages/components/routes, runtime styles, product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, product feature work, public launch work, or reference brand assets/code/text changed.

## 2026-05-15 - Current status sync after UI-1

- Updated `docs/status/current-status.md` to match `main` at `cf8befd Add Airbiz UI design direction`.
- Recorded UI-1 as merged and kept controlled pilot rehearsal as ready but not run, with real customer data still blocked.
- Kept this docs-only; no rehearsal run, product/API/UI/auth/RBAC/payment behavior, tests, Prisma schema, migrations, product feature work, public launch work, or E2E claim changed.

## 2026-05-17 - Staging demo secret generator

- Added `scripts/operator/generate-staging-demo-secrets.ps1` for local operator-only staging/demo secret generation. The script writes generated values only under ignored `.local/secrets`, prints labels/paths only, and supports controlled pilot readiness without exposing secrets. Official rehearsal remains NO-GO until prerequisites 1-7 are READY.

## 2026-05-17 - Staging deployment scaffold

- Added a placeholder-only private VPS + Docker Compose staging deployment scaffold with no secrets added. Official rehearsal remains NO-GO until prerequisites 1-7 receive operator/environment READY confirmation.

## 2026-05-17 - VPS staging purchase deferred

- Recorded that VPS/staging purchase is deferred due to no budget. Future VPS requirements are documented, official rehearsal remains NO-GO, prerequisites 1-7 remain not READY, and real customer data remains BLOCKED; next work should move back to local-safe product work or local rehearsal preparation.

## 2026-05-17 - Payment trust UI clarity PT-1

- Added copy-only payment review guidance on public slip upload and staff verify/reject controls so customers and staff see that slip is evidence only and invoice is not PAID until explicit staff verification. Added focused E2E assertions; no API, DB, schema, auth/RBAC, payment transition, LINE/OCR/gateway/bank API, auto-paid, auto-reconcile, rehearsal, deploy, or public launch work changed.

## 2026-05-17 - Current status sync after PR 90

- Synced current status to PR #90 squash baseline `869ed36`. PT-2 remains planned but not implemented. Official rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-17 - Payment trust verify guard PT-2

- Added a UI-only inline confirmation guard before staff payment verification. The existing verify API remains the only payment decision path after confirmation; reject behavior, API, DB, schema, auth/RBAC, branch scope, and payment state transitions are unchanged. Official rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-17 - Current status sync after PR 92

- Synced current status to PR #92 squash baseline `21eb8ab`. PT-2 verify confirmation guard is merged; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-17 - Payment trust outcome clarity PT-3

- Added display-only invoice payment history outcome copy for manually verified and rejected payment review rows. Files changed: `apps/web/app/invoices/[id]/page.tsx`, `apps/web/app/invoices/InvoicePaymentHistory.tsx`, `apps/web/e2e/helpers/invoices-ui-fixture/cases.ts`, `apps/web/e2e/helpers/invoices-ui-fixture/review-outcome.ts`, and `apps/web/e2e/helpers/invoices-ui-fixture/safety.ts`.
- Result: verified rows state that staff manually verified the payment and the invoice became PAID through staff verification; rejected rows label the rejection reason and state the invoice remains unpaid/issued. API, DB, schema, auth/RBAC, branch scope, and payment state transitions are unchanged.
- Evidence: `git diff --check`, line-limit report-only `over-limit=68`, context-budget `WARN=1`/`HIGH WARN=0`, `scripts/auto-cleanup.ps1` report-only, `tsc --noEmit`, and user-shell focused E2E `e2e/invoices/invoices-ui.spec.ts`: 7 passed.
- Not done: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and no LINE/OCR/gateway/bank API/auto-paid/auto-reconcile work was added.
- Next step: complete PR flow for PT-3 before starting another product slice.

## 2026-05-17 - Current status sync after PR 94

- Synced current status to PR #94 squash baseline `0a54493 Add payment review outcome clarity`. PT-1, PT-2, and PT-3 are merged; PT-4 is not started. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-17 - PT-4 payment review queue guidance

- Added PT-4 staff-facing payment review queue guidance and post-review result guidance without API, DB, schema, payment transition, auth, or RBAC changes. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 96

- Synced current status to PR #96 squash baseline `924027e Add payment review queue guidance`. PT-1 through PT-4 are merged; local rehearsal preparation discovery is recommended but not started. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-18 - OD-1 dashboard next actions

- Added dashboard next-action guidance linking staff to jobs, unassigned jobs, payment review, invoices, and service jobs summary. This is UI/navigation guidance only; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 98

- Synced current status to PR #98 squash baseline `7581f72 Add dashboard next actions`. OD-1 is merged, PT-1 through PT-4 remain completed, official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, VPS/staging remains deferred due to no budget, and next work is not started yet.

## 2026-05-18 - Local rehearsal prep checklist

- Added `docs/local-rehearsal-prep-checklist.md` for local demo-like rehearsal preparation only. Local proof is not official staging/pilot proof; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 100

- Synced current status after PR #100 merge. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-1 technician job next steps guidance

- Added technician job next-step guidance as UI/status-copy only. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 102

- Synced current status to PR #102 squash baseline `c5f43be Add technician job next steps guidance`. TJF-1 is merged; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-2 technician completion evidence guidance

- Added display-only completion evidence guidance when technicians select COMPLETED. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-3 technician photo evidence upload clarity

- Clarified technician job photo upload and photo list copy as display-only job-site evidence guidance. Focused technician E2E proof from user shell: 3 passed, 0 failed, 0 skipped. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 105

- Synced current status to PR #105 squash baseline `55aaedf Clarify technician job photo evidence upload`. TJF-3 is merged; next work is not started yet. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-18 - TJF-4 technician post-completion guidance

- Added display-only technician post-completion guidance for completed jobs and evidence review. Focused technician E2E proof from user shell: 2 passed, 0 failed, 0 skipped. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - JOF-1 job operational next action guidance

- Added display-only job operational next-action guidance on job detail using existing job status, technician assignment, invoice state, evidence counts, and user capability. Focused E2E proof from user shell: 5 passed, 0 failed, 0 skipped. Full E2E is not claimed. No API, DB, schema, job transition, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 108

- Synced current status to PR #108 squash baseline `86408c9 Add job operational next actions`. JOF-1 is merged; next work is not started yet. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-19 - CSL-1 customer service-location flow guidance

- Added display-only customer detail next-action guidance for customer -> service location -> job flow. Focused customer E2E proof from user shell: 1 passed, 0 failed, 0 skipped. No API, DB, schema, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 110

- Synced current status to PR #110 squash baseline `4c1b94e Add customer service-location flow guidance`. CSL-1 is merged; full local Playwright proof from user shell is 136 passed, 0 failed, 0 skipped as local-only proof. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - INV-1 invoice operational next actions

- Added display-only invoice operational next-action guidance on invoice detail. Focused invoice E2E proof from user shell: 8 passed (4.6s), 0 failed, 0 skipped. No API, DB, schema, payment transition, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 112

- Synced current status to PR #112 squash baseline `cf40b3a Add invoice operational next actions`. INV-1 is merged; full local Playwright proof from user shell remains 136 passed, 0 failed, 0 skipped as local-only proof. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, VPS/staging remains deferred due to no budget, and next work has not started.

## 2026-05-20 - ROP-1 service jobs report guidance

- Added service jobs report operational guidance. Focused reports E2E proof from user shell: 6 passed (3.5s), 0 failed, 0 skipped. No API, DB, auth/RBAC, payment transition, or job transition behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Job detail readonly E2E assertion fix

- Tightened the job detail readonly technician name assertion to exact text to avoid duplicate copy matches. Focused job detail E2E proof from user shell: 2 passed (1.9s), 0 failed, 0 skipped. Full local Playwright proof from user shell: 138 passed (1.2m), 0 failed, 0 skipped as local-only proof. No application code, API, DB, auth/RBAC, payment transition, or job transition behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Current status sync after readonly assertion fix

- Synced `docs/status/current-status.md` to baseline `f412757 Fix job detail readonly technician assertion` and recorded PERF-1 Heavy List Pages Performance Discovery as the next read-only Scout slice. This is status-only; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - PERF-1A dashboard summary

- Added a bounded read-only dashboard summary endpoint and updated `/dashboard` SSR to use `GET /jobs/dashboard-summary` instead of fetching the full jobs list. Focused dashboard E2E proof from user shell: 1 passed (3.8s), 0 failed, 0 skipped. Local static proof completed for diff check, line-limit report-only, context-budget report-only, web TypeScript, API build, and auto-cleanup report-only. No DB/schema, payment transition, job state transition, real integration, official rehearsal, or real customer data behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Agent session handoff and PR hygiene guardrails

- Added `docs/agent/workflow/session-handoff-and-review.md` for start-of-session bootstrap, old-work discovery, session reset timing, handoff content, subagent boundaries, and independent review gates.
- Added `scripts/prepare-session-handoff.ps1` as a read-only local evidence scaffold; smoke test printed branch `main`, HEAD `b3ac8ca`, working tree status, diff stat, and recent commits.
- Routed the new workflow doc from `AGENTS.md` and `docs/agent/workflow-rules.md`.
- Tightened PR/merge hygiene docs for no placeholders, real validation output, no `codex` naming, explicit squash subjects, post-merge sync, and safe branch cleanup.
- Updated `docs/status/current-status.md` from stale baseline `2e9d256` to `b3ac8ca Add dashboard summary endpoint`.
- Added a scaffold warning to `scripts/prepare-pr-summary.ps1`.
- Independent review found both handoff and PR summary scaffolds under-reported untracked files; both scripts now print untracked files separately because `git diff --stat` omits them before staging.
- Independent re-review confirmed the two Medium untracked-file findings are closed and found no new regression in scope.
- Validation completed: `git diff --check` exit 0 with an LF-to-CRLF Git warning for `scripts/prepare-pr-summary.ps1`; `scripts/check-line-limit.ps1` report-only `over-limit=67`; `scripts/check-context-budget.ps1` report-only `OK=456, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output.
- Additional doc-reference check: `scripts/check-doc-references.ps1` was attempted but blocked by the local PowerShell/.NET runtime missing `[System.IO.Path]::GetRelativePath`; direct `Test-Path` checks for the new workflow doc and handoff script returned `True`.
- No product/API/UI behavior, auth/RBAC, branch scope, payment state transition, schema, dependency, E2E safety gate, PR, merge, push, or branch deletion changed.
- E2E was not attempted because this was a docs/script workflow guardrail slice with no runtime product behavior change.

## 2026-05-20 - E2E API wait stability

- Added a shared E2E API pathname matcher and updated MFA/technician E2E waits so tests no longer depend on exact absolute API URL strings.
- Added a focused exact-path E2E stability dirty-path allowlist and wired it into the shared safety gate, without adding broad directory allowlists.
- Focused E2E proof from user shell: 5 passed (5.9s), 0 failed, 0 skipped.
- Full local serial Playwright proof from user shell: 138 passed (1.2m), 0 failed, 0 skipped.
- Local static validation completed: `git diff --check` exit 0; `scripts/check-line-limit.ps1` report-only `over-limit=67`; `scripts/check-context-budget.ps1` report-only `OK=458, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0.
- No production API, DB/schema, auth/RBAC, branch-scope, payment transition, job transition, dependency, or real integration behavior changed. Default parallel-worker E2E was not claimed.

## 2026-05-20 - Current status sync to E2E API wait baseline

- Synced `docs/status/current-status.md` latest baseline to `461c7a5 Stabilize E2E API waits` and recorded PR #115 through PR #119 in the merged-work baseline list.
- This is docs-only status sync after side-work merges. No product/API/UI behavior, auth/RBAC, DB/schema, payment state transition, job state transition, dependency, deployment, or real integration behavior changed.
- Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Controlled pilot prerequisite audit artifact

- Added `docs/pilot-rehearsal-prerequisite-audit.md` as a docs-only checklist for controlled pilot rehearsal prerequisites 1-7 with current NOT READY / NEEDS OPERATOR CONFIRMATION status, existing source references, and operator evidence blanks.
- Updated `docs/status/current-status.md` to point the safest next step at the new prerequisite audit artifact.
- No runtime code, API, DB, schema, auth/RBAC, payment state transition, job state transition, deploy script, secrets handling, `.local/secrets`, E2E safety allowlist, official rehearsal, or real customer data changed.
- Official controlled pilot rehearsal remains NO-GO, local E2E proof remains local-only, and real customer data remains BLOCKED until all prerequisites are READY with operator/environment evidence.

## 2026-05-20 - Current status sync after PR 121

- Synced `docs/status/current-status.md` latest baseline to `1abd53c Add pilot rehearsal prerequisite audit` and recorded PR #121 in the merged-work baseline list.
- This is docs-only status sync. No runtime code, API, DB/schema, auth/RBAC, deploy script, secrets handling, payment/job state transition, E2E safety allowlist, official rehearsal, product/performance work, or real customer data changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, local proof remains local-only, and prerequisites 1-7 still require READY operator/environment evidence.

## 2026-05-20 - PERF-1 reports drilldown cap

- Added a server-side 50-row cap for `/reports/service-jobs-summary` drilldown rows while keeping summary totals as full aggregate counts for all matching jobs.
- Added UI copy that states the drilldown cap and preserves the existing empty-state path.
- Added focused E2E coverage for the capped drilldown case using local/dev fixture data only.
- Focused reports E2E proof from user shell: 7 passed (3.6s), 0 failed, 0 skipped.
- Agent-run focused E2E attempts are not counted as passed: the first run skipped 7 tests because dirty helper paths were not yet in the exact safety metadata; the later run skipped 7 tests because `database-url-missing` blocked the agent shell. Full local Playwright was not run for this slice.
- Reports E2E safety metadata was updated with exact touched helper paths only; no schema, auth/RBAC, payment transition, job transition, official rehearsal, or real customer data changed.

## 2026-05-20 - Current status sync after PR 123

- Synced `docs/status/current-status.md` latest baseline to `7506be8 Cap service jobs report drilldown` and recorded PR #123 as merged.
- Changed PERF-1 reports drilldown cap wording from working-tree/in-progress state to merged state.
- Preserved the safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, local proof remains local-only, full local Playwright was not run for this slice, and focused reports E2E proof from user shell remains 7 passed (3.6s), 0 failed, 0 skipped.
- This is docs-only status sync; no product/API/UI behavior, auth/RBAC, DB/schema, payment state transition, job state transition, dependency, deployment, real integration, E2E safety allowlist, or real customer data changed.
- Validation completed: `git diff --check` exit 0; `scripts/check-line-limit.ps1` report-only exit 0 with `over-limit=67`; `scripts/check-context-budget.ps1` report-only exit 0 with `OK=458, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` report-only exit 0 with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output.
- Next step: review this docs-only diff before any commit, push, or PR; after this status-sync PR is merged, do not start another status-sync loop solely to chase the status-sync merge commit.

## 2026-05-21 - PERF-1 jobs bounded list summary

- Added `GET /jobs/list-summary` and updated `/jobs` to render capped list rows from that endpoint while keeping existing `/jobs` and `/jobs/form-options` contracts unchanged.
- Files changed: `apps/api/src/app.module.ts`, `apps/api/src/jobs/jobs-list-summary.controller.ts`, `apps/api/src/jobs/jobs-list-summary.service.ts`, `apps/web/app/jobs/jobs-page.api.ts`, `apps/web/app/jobs/jobs-page.metrics.ts`, `apps/web/app/jobs/jobs-page.types.ts`, `apps/web/app/jobs/page.tsx`, `apps/web/e2e/jobs/jobs-summary.spec.ts`, and this minimal work-log entry required by pre-commit.
- Result: aggregate metrics remain full-branch via count/groupBy/unassigned count, rendered jobs rows are capped server-side at 50, and auth/RBAC follows the existing jobs read guards/roles.
- Evidence: `git diff --check` exit 0; `scripts/check-line-limit.ps1` exit 0 report-only `over-limit=67`; `scripts/check-context-budget.ps1` exit 0 `OK=460, WARN=2, HIGH WARN=0`; `scripts/auto-cleanup.ps1` exit 0 report-only with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0 with no output; `pnpm.cmd --dir apps/api run build` exit 0 with `nest build`; user-shell focused E2E `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-summary.spec.ts --workers=1` returned 2 passed (2.5s).
- Merge result: PR #125 was squash merged into `main` as `98f301c Cap jobs page list summary`.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging or pilot proof.
- Not done: full E2E was not run and is not claimed; agent-shell focused E2E was blocked by missing auth env and is not counted as passed; no `/customers`, `/jobs/form-options` search/dependent loading, schema/migration, job/payment transition, deploy/secrets, or real customer data work was done.
- Next step: run read-only `/jobs/form-options` search/dependent loading discovery; do not start implementation or the next PERF-1 slice without approval.

## 2026-05-21 - PERF-1 jobs form-options dependent loading

- Implemented PERF-1 `/jobs/form-options` dependent loading with bounded endpoints `GET /jobs/form-options/bootstrap`, `GET /jobs/form-options/customers?query=...`, and `GET /jobs/form-options/customer-relations?customerId=...`.
- Updated `/jobs` so the page no longer SSR-fetches full `GET /jobs/form-options`; existing `GET /jobs/form-options` contract and `POST /jobs` server behavior remain unchanged.
- Files changed: reviewed 31 staged PERF-1 files plus this minimal work-log entry required by pre-commit.
- Preserved branch scope/auth/RBAC and did not include schema/migration, job/payment transition, deploy/secrets, real customer data, or `/customers` work.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-api-auth.spec.ts --workers=1` returned 9 passed.
- Full E2E is not yet accepted before commit because the dirty-worktree safety gate blocked the broader run.
- Next step: commit this reviewed PERF-1 slice, rerun static/build validation, then run full E2E from a clean worktree before push/PR.

## 2026-05-21 - Full E2E API readiness helper fix

- Fixed `scripts/full-e2e-local.ps1` API readiness preflight to use existing `GET /health` and to treat HTTP responses with status codes as reachable while keeping connection refused/timeouts unreachable.
- This is a scoped local E2E helper fix for the PERF-1 validation path, not a status-sync loop and not a product API behavior change.
- Full E2E has not passed yet; rerun `scripts/full-e2e-local.ps1 -Run` from a clean worktree before push/PR.

## 2026-05-21 - Generated test cleanup helper fix

- Fixed `scripts/clean-generated.ps1` so ignored/untracked `apps/web/test-results/.last-run.json` is removed when present instead of restored from git.
- User-shell full E2E Playwright proof for this branch passed before the cleanup fix: 142 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0.
- Remaining issue was post-E2E cleanup tooling only; this does not change PERF-1 feature behavior, product API/web code, tests, schema, auth/RBAC, branch scope, deploy/secrets, real customer data, or `/customers`.

## 2026-05-21 - Current status sync after PR 127

- Updated current status after PR #127 merge to main HEAD `75cde30 Add dependent jobs form option loading`.
- Removed stale branch/commit/rerun wording and recorded accepted user-shell full E2E proof: `scripts/full-e2e-local.ps1 -Run` returned 142 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, or `/customers` work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: proceed with the PowerShell operator-proof runbook audit and read-only full repository security audit.

## 2026-05-22 - SEC-01 technician branch isolation

- Implemented SEC-01 branch isolation for privileged technician read/detail/photo paths so technician lookup must match the request branch, job lookup must match technician/job/branch, and photo file lookup scopes through job technician/branch.
- Files changed: technician job/photo API services/controllers, focused technician branch-isolation E2E helpers/spec, and this minimal status entry required before commit.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-branch-isolation.spec.ts --workers=1` returned 3 passed.
- Full E2E is pending post-commit; local proof remains local-only, not official staging or pilot proof.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and no schema/migration, broad auth/RBAC change, job/payment transition, deploy/secrets, `.local/secrets`, real customer data, or `/customers` work changed.
- Next step: commit the reviewed SEC-01 diff, rerun static/build validation and full E2E, then continue PR lifecycle only if clean.

## 2026-05-22 - Current status sync after PR 129

- Updated current status after PR #129 merge to main HEAD `f56c9f5 Enforce technician branch isolation`.
- Replaced stale SEC-01 pre-merge wording with accepted proof: focused SEC-01 E2E returned 3 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 145 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-02 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: do not start SEC-02, `/customers`, unrelated security fixes, or a baseline-only status-sync loop without explicit approval.

## 2026-05-22 - SEC-02 sessionVersion revocation

- Implemented SEC-02 session revocation with `User.sessionVersion`, signed-cookie version checks, logout revocation for valid current sessions, and password-reset completion revocation.
- Focused reset/session revocation user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts --workers=1` returned 6 passed.
- MFA regression user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/auth/mfa-setup-ui.spec.ts e2e/auth/mfa-recovery-codes.spec.ts e2e/auth/mfa-totp-auth.spec.ts --workers=1` returned 16 passed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-22 - Current status sync after PR 131

- Updated current status after PR #131 merge to main HEAD `f9b1596 Enforce session version revocation`.
- Replaced stale SEC-02 pre-merge wording with accepted proof: focused reset/session revocation E2E returned 6 passed; MFA regression E2E returned 16 passed; full E2E `scripts/full-e2e-local.ps1 -Run` returned 146 passed, 0 failed, 0 skipped, 0 did-not-run, exitCode 0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema beyond the already-merged SEC-02 migration, payment/job state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-03 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- Next step: do not start SEC-03, `/customers`, unrelated security fixes, or a baseline-only status-sync loop without explicit approval.

## 2026-05-23 - SEC-03 job photo upload storage hardening

- Implemented SEC-03 job photo upload/storage hardening with PNG/JPEG/WebP magic-byte validation, spoofed MIME rejection, MIME/signature mismatch rejection, protected photo `nosniff`, and local write `{ flag: 'wx' }`.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/technicians/technician-photo-storage-hardening.spec.ts --workers=1` returned 2 passed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.
- No schema/migration, auth/RBAC, job/payment state transition, EXIF stripping, storage key redesign, object storage migration, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-04 work changed.

## 2026-05-23 - Current status sync after PR 133

- Updated current status after PR #133 merge to main HEAD `ba9715d Harden job photo upload storage validation`.
- This entry supersedes stale SEC-03 pre-merge wording above: SEC-03 job photo upload/storage hardening is merged into `main`.
- Accepted proof: focused SEC-03 E2E returned 2 passed, 0 failed, 0 unexpected skipped; full E2E `scripts/full-e2e-local.ps1 -Run` returned 148 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, EXIF stripping, storage key redesign, object storage migration, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-04 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-23 - SEC-04 invoice list hardening

- Implemented SEC-04 invoice list hardening with bounded staff `GET /invoices/list-summary`, explicit select, 50-row cap, latest payment only, and no full payment history in the list summary.
- Updated `/invoices` to use the bounded summary while preserving legacy `GET /invoices`, invoice detail, payment verify/reject, public payment token, and slip upload/verification behavior.
- Added report-only `scripts/sec-post-write-review.ps1` and tightened invoice E2E safety allowlists to exact paths; the script reports warnings=0.
- Focused user-shell proof: invoices API E2E returned 8 passed; invoices UI E2E returned 8 passed with a residual fixture cleanup warning that created users will be deactivated, not a test failure.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-23 - Current status sync after PR 135

- Updated current status after PR #135 merge to main HEAD `9038fbc Harden invoice list summary loading`.
- This entry supersedes stale SEC-04 pre-merge wording above: SEC-04 invoice list hardening is merged into `main`.
- Accepted proof: focused invoices API E2E returned 8 passed; focused invoices UI E2E returned 8 passed with a residual fixture cleanup warning that created users will be deactivated, not a test failure; full E2E `scripts/full-e2e-local.ps1 -Run` returned 149 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with cleanup completed successfully; `scripts/sec-post-write-review.ps1` returned warnings=0.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, public payment token behavior, slip upload/verification behavior, deploy/secrets, `.local/secrets`, real customer data, `/customers`, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-04 customer list hardening follow-up

- Implemented bounded customer list reads with `/customers/list-summary` and bounded customer form search with `/customers/options`, preserving legacy `GET /customers` and `GET /customers/:id`.
- Focused customer E2E user-shell proof on the latest worktree returned 7 passed; full E2E is pending post-commit.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - Current status sync after PR 137

- Updated current status after PR #137 merge to main HEAD `d7586f6 Harden customer list reads`.
- This entry supersedes stale SEC-04 customer list pre-merge wording above: SEC-04 customer list hardening is merged into `main`.
- Accepted proof: focused customer E2E returned 7 passed, 0 failed, 0 unexpected skipped; full E2E returned passed=153, failed=0, skipped=0, did-not-run=0, exitCode=0; `scripts/clean-generated.ps1` ran and git status remained clean.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, deploy/secrets, `.local/secrets`, real customer data, `/customers` new work, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-04 customer detail summary hardening

- Implemented bounded `GET /customers/:id/detail-summary` and updated the customer detail page to use it while preserving legacy `GET /customers/:id`.
- Jobs rows are capped at 50 while full aggregate metrics remain correct; unit capping is deferred to preserve the visible unit edit workflow, and locations are not capped.
- Focused user-shell E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/customers/customer-detail-summary-overfetch.spec.ts --workers=1` returned 3 passed, 0 failed.
- Full E2E is pending post-commit; do not claim PR merged yet.
- Safety status: official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging or pilot proof.

## 2026-05-24 - Current status sync after PR 139

- Updated current status after PR #139 merge to main HEAD `d758073 Harden customer detail summary loading`.
- This entry supersedes stale SEC-04 customer detail pre-merge wording above: SEC-04 customer detail summary loading is merged into `main`.
- Accepted proof: focused customer detail E2E `pnpm.cmd --filter web test:e2e -- e2e/customers/customer-detail-summary-overfetch.spec.ts --workers=1` returned 3 passed, 0 failed; full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Implementation notes preserved: bounded `GET /customers/:id/detail-summary` added, jobs rows capped at 50, full aggregate metrics preserved, unit capping deferred to preserve the visible unit edit workflow, locations not capped, and legacy `GET /customers/:id` unchanged.
- This is docs-only status cleanup; no product/API/web behavior, auth/RBAC, schema/migration, job/payment state transition, deploy/secrets, `.local/secrets`, real customer data, or SEC-05 work changed.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 report-only dependency audit tooling

- Implemented report-only dependency audit tooling with `pnpm.cmd run security:audit:prod` and `pnpm.cmd run security:audit:all`.
- Audit commands completed with FINDINGS and did not upgrade, pin, or fix dependencies; `pnpm-lock.yaml`, CI workflows, deploy/secrets, `.local/secrets`, product/API/web behavior, and real customer data were not changed.
- Prod audit reported 17 advisories and all-deps audit reported 20 advisories; dependency triage and runtime pinning remain a separate next slice.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only.

## 2026-05-24 - Current status sync after PR 141

- Updated current status after PR #141 merge to main HEAD `5c2c19c Add report-only dependency audit tooling`.
- This entry supersedes stale SEC-05 local/lifecycle wording above: SEC-05 report-only dependency audit tooling is merged into `main`.
- Accepted audit proof remains FINDINGS, not fixed dependencies: prod audit reported 17 advisories (8 high, 7 moderate, 2 low), and all-deps audit reported 20 advisories (10 high, 8 moderate, 2 low), including `effect`, `next`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion`.
- No dependency upgrade, dependency pinning, `pnpm-lock.yaml` change, CI workflow, product/API/web behavior change, deploy/secrets change, `.local/secrets` access, or real customer data use is included; dependency triage and runtime pinning remain a separate next slice.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 Web runtime Next advisory slice

- Implemented the SEC-05 Web runtime Next advisory slice by bumping `apps/web` Next to `16.2.6`; `pnpm-lock.yaml` changed only for Next-related packages.
- Audit remains FINDINGS, not fully fixed dependencies: prod audit is reduced from 17 advisories to 4 and all-deps audit is reduced from 20 advisories to 7; Next advisories are removed, while `effect`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` remain for separate slices.
- Focused dashboard smoke returned 1 passed; full E2E remains pending post-commit.
- No Prisma/effect fix, Express/qs/ip-address fix, dev-only advisory fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - Current status sync after PR 143

- Updated current status after PR #143 merge to main HEAD `7c9bd63 Bump Next runtime dependency`; this is PR #143 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 Web runtime Next pre-merge wording above: the slice is merged into `main`, `apps/web` Next is bumped to `16.2.6`, and Next advisories are removed.
- Accepted proof: focused dashboard smoke `pnpm.cmd --filter web test:e2e -- e2e/dashboard/dashboard-auth.spec.ts --workers=1` returned 1 passed (1.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0. Cleanup completion is not claimed because exact cleanup output was not provided.
- Audit remains FINDINGS, not fully fixed dependencies: prod audit remains 4 advisories and all-deps audit remains 7 advisories, including `effect`, `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion`; remaining dependency fixes require separate slices.
- This is docs-only status cleanup; no product/API/web behavior, Prisma/effect fix, Express/qs/ip-address fix, postcss follow-up, dev-only advisory fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-24 - SEC-05 Prisma/effect advisory fix

- Implemented the SEC-05 Prisma/effect advisory slice by bumping `@prisma/client` and `prisma` to `6.19.3`; `@prisma/config` now resolves `effect` to `3.21.0`.
- Audit output removed the `effect` advisory; remaining `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` advisories are separate future slices.
- User-shell proof: `pnpm.cmd run db:generate` generated Prisma Client v6.19.3 successfully. Focused DB-backed E2E and full E2E remain pending post-commit.
- No override, Prisma v7 package bump, schema/migration change, app code change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only.

## 2026-05-24 - Current status sync after PR 145

- Updated current status after PR #145 merge to main HEAD `c3ff10a Bump Prisma dependencies for effect advisory`; this is PR #145 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 Prisma/effect local/pending wording above: the slice is merged into `main`, `@prisma/client` and `prisma` are bumped to `6.19.3`, and `@prisma/config` resolves `effect` to `3.21.0`.
- Accepted proof: user-shell `pnpm.cmd run db:generate` generated Prisma Client v6.19.3 successfully; focused DB-backed E2E returned 23 passed (3.4s); full E2E `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.1m), failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `effect` advisory is removed; remaining prod advisories are `ip-address`, `postcss`, and `qs`; remaining all-deps advisories are `fast-uri`, `brace-expansion`, `ip-address`, `postcss`, and `qs`.
- No override, Prisma v7 package bump, schema/migration change, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. `ip-address`, `postcss`, `qs`, `fast-uri`, and `brace-expansion` remain separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - SEC-05 qs advisory override slice

- Implemented the SEC-05 qs advisory slice by adding root `pnpm.overrides.qs = 6.15.2`; `pnpm-lock.yaml` now resolves `body-parser` and `express` to `qs@6.15.2`.
- Audit output removed the `qs` advisory, but audit remains FINDINGS: prod still has `ip-address` and `postcss`; all-deps still has `fast-uri`, `brace-expansion`, `ip-address`, and `postcss`.
- Validation passed locally for dependency audit, post-write review, diff check, line/context report-only checks, auto-cleanup report-only, web TypeScript noEmit, and API build. Full E2E remains pending post-commit.
- No `ip-address`, `postcss`, `fast-uri`, or `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Current status sync after PR 147

- Updated current status after PR #147 merge to main HEAD `5f2e73a Override qs for security advisory`; this is PR #147 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 qs local/pending wording above: the slice is merged into `main`, root `pnpm.overrides.qs` pins `qs` to `6.15.2`, and `pnpm-lock.yaml` resolves `body-parser` and `express` to `qs@6.15.2`.
- Accepted proof: focused API E2E `pnpm.cmd --filter web test:e2e -- e2e/auth/reset-required-auth.spec.ts e2e/invoices/invoices-api-auth.spec.ts e2e/payments/customer-payment-link-api.spec.ts --workers=1` returned 23 passed (2.7s), 0 failed, 0 unexpected skipped; full E2E `scripts/full-e2e-local.ps1 -Run` returned 156 passed (1.0m), passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `qs` advisory is removed; remaining prod advisories are `ip-address` and `postcss`; remaining all-deps advisories are `fast-uri`, `brace-expansion`, `ip-address`, and `postcss`.
- No `ip-address`, `postcss`, `fast-uri`, or `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - SEC-05 ip-address advisory parent bump

- Implemented the SEC-05 ip-address advisory slice by pinning `apps/api` `express-rate-limit` to `8.5.2`; `pnpm-lock.yaml` now resolves `express-rate-limit@8.5.2` to `ip-address@10.2.0`.
- Audit output removed the `ip-address` advisory, but audit remains FINDINGS: prod still has `postcss`; all-deps still has `fast-uri`, `brace-expansion`, and `postcss`.
- Validation passed locally for dependency audit, post-write review, diff check, line/context report-only checks, auto-cleanup report-only, web TypeScript noEmit, and API build. Focused API E2E and full E2E remain pending post-commit.
- No `postcss`, `fast-uri`, or `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Current status sync after PR 149

- Updated current status after PR #149 merge to main HEAD `e8063bb Bump express-rate-limit for ip-address advisory`; this is PR #149 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 ip-address local/pending wording above: the slice is merged into `main`, `apps/api` `express-rate-limit` is pinned to `8.5.2`, and `pnpm-lock.yaml` resolves `express-rate-limit@8.5.2` to `ip-address@10.2.0`.
- Accepted proof: focused API E2E returned 27 passed (3.2s), 0 failed, 0 unexpected skipped; full E2E returned passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Audit state: the `ip-address` advisory is removed; prod audit remains FINDINGS with `postcss`; all-deps audit remains FINDINGS with `fast-uri`, `brace-expansion`, and `postcss`.
- No `postcss`, `fast-uri`, or `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - SEC-05 postcss advisory override slice

- Implemented the SEC-05 postcss advisory slice by adding root `pnpm.overrides.postcss = 8.5.10`; `pnpm-lock.yaml` now resolves `next@16.2.6` to `postcss@8.5.10`.
- Audit output removed the `postcss` advisory: prod audit returned PASS, while all-deps audit still reports FINDINGS for `fast-uri` and `brace-expansion`.
- Focused dashboard smoke returned 1 passed (1.9s), 0 failed, 0 unexpected skipped; full E2E returned 156 passed (1.1m), summary passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean.
- No `fast-uri` fix, `brace-expansion` fix, CI workflow, deploy/secrets change, `.local/secrets` access, product behavior change, or real customer data use is included.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - Full E2E helper stderr handling

- Hardened `scripts/full-e2e-local.ps1` so non-fatal stderr warnings are preserved but no longer abort before Playwright summary parsing.
- The later full E2E rerun after process capture hardening returned a clean summary; the SEC-05 postcss slice remains pending PR lifecycle.

## 2026-05-25 - Full E2E helper process capture

- Hardened `scripts/full-e2e-local.ps1` to run Playwright through `Start-Process` with redirected stdout/stderr, preserving warning text without PowerShell aborting before summary parsing.
- User-shell full E2E returned 156 passed (1.1m), summary passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean. The SEC-05 postcss slice remains pending PR lifecycle.

## 2026-05-25 - Current status sync after PR 151

- Updated current status after PR #151 merge to main HEAD `2b6f675 Override postcss for security advisory`; this is PR #151 stale wording cleanup, not a baseline-only status-sync loop.
- This entry supersedes stale SEC-05 postcss pre-merge wording above: the slice is merged into `main`, root `pnpm.overrides.postcss` pins `postcss` to `8.5.10`, and `pnpm-lock.yaml` resolves `next@16.2.6` to `postcss@8.5.10`.
- Accepted proof: focused dashboard smoke returned 1 passed (1.1s), 0 failed, 0 unexpected skipped; full E2E returned 156 passed (1.1m), passed=156, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved and final git status clean.
- Audit state: prod audit returned PASS; all-deps audit remains FINDINGS only for `fast-uri` and `brace-expansion`.
- No `fast-uri` fix, `brace-expansion` fix, product/API/web behavior change, CI workflow, deploy/secrets change, `.local/secrets` access, or real customer data use is included. Remaining advisory fixes are separate future slices.
- Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and local proof remains local-only, not official staging/pilot proof.

## 2026-05-25 - F-01 payment review atomicity fix

- Implemented transaction-safe compare-and-swap payment review transitions so verify/reject update only `PENDING_VERIFICATION` payments matching payment id, invoice id, and invoice branch scope.
- Verify marks invoice `PAID` and creates `PAYMENT_VERIFIED` only after a successful CAS; reject creates `PAYMENT_REJECTED` only after a successful CAS; stale review attempts return `payment must be pending verification`.
- Added focused race E2E coverage for concurrent verify-vs-reject, replay denial, and single outbox event consistency.
- Accepted user-shell focused proof: `pnpm.cmd --filter web test:e2e -- e2e/payments/payment-notification-outbox.spec.ts --grep "concurrent verify and reject" --workers=1` returned 7 passed (1.8s), 0 failed, 0 skipped.
- Local static validation returned exit 0 for `git diff --check`, report-only line/context/auto-cleanup checks, web TypeScript noEmit, and API build; clean-tree full E2E proof was recorded later and supersedes the pending wording from this implementation entry.
- No schema/migration, auth/RBAC broad change, public upload behavior change, auto-paid, auto-reconcile, LINE/OCR/gateway/bank API, deploy/secrets, `.local/secrets`, status sync, or real customer data use is included.

## 2026-05-25 - F-01 validation status correction

- Corrected `docs/status/current-status.md` for PR #153 to record accepted full E2E proof: passed=157, failed=0, skipped=0, did-not-run=0, exitCode=0, with the residual invoices-ui cleanup warning preserved.
- This is a docs-only hook-required correction; no production code, E2E tests, broad docs cleanup, status-sync loop, or merge is included.

## 2026-05-26 - F-01 post-merge docs cleanup

- Recorded F-01 payment review atomicity as merged to `main` via PR #153 at merge commit `652947dfe286abf8197fec9ee68dc6a0e63bfed8`.
- Preserved accepted proof: focused concurrent verify/reject E2E returned 7 passed, and full E2E returned passed=157, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Cleanup warning remains a note only: fixture delete was incomplete and created users will be deactivated.
- This is docs-only post-merge wording cleanup; no production code, tests, broad status sync, archive, or unrelated baseline cleanup is included.

## 2026-05-26 - Invoices UI fixture cleanup warning fix

- Added invoices-ui fixture cleanup coverage for created notification events by passing `deleteNotificationEvents: true` to the existing payment fixture row cleanup.
- Files changed: `apps/web/e2e/helpers/invoices-ui-fixture/cleanup.ts`.
- Accepted focused E2E proof: `pnpm.cmd --filter web test:e2e -- e2e/invoices/invoices-ui.spec.ts --workers=1` returned 8 passed, failed=0, skipped=0, did-not-run=0; cleanup warning was not visible in the provided output.
- Local static validation before commit returned exit 0 for `git diff --check`, context/line report-only checks, and web TypeScript noEmit.
- Accepted full E2E proof: `powershell -ExecutionPolicy Bypass -File scripts/full-e2e-local.ps1 -Run` returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.
- No production code, dependency, deployment, safety gate or allowlist change, warning suppression, feature work, status sync, staging/pilot proof, or real customer data use is included. Local proof only.
- PR #154 is merged into `main` at `b11ea25f014c8cd65442a48c1a8be9a731131b47`; next step is to pause before unrelated status sync, dependency, deployment, or feature work.

## 2026-05-29 - SEC-05 fast-uri advisory override

- Added root `pnpm.overrides.fast-uri = 3.1.2`; `pnpm-lock.yaml` now resolves `fast-uri@3.1.2` and `ajv@8.18.0` to `fast-uri: 3.1.2`.
- Lockfile-only dependency resolution caused ESLint peer snapshot key normalization only; no parent version bump for `@nestjs/cli`, Angular devkit, ajv, eslint, glob, minimatch, or `brace-expansion` is included, and no production source, test, deployment, or secret changes are included.
- Local validation: `git diff --check` exit 0; line-limit check report-only with `over-limit=65`; context-budget check returned `OK=509, WARN=3, HIGH WARN=0`; auto-cleanup was report-only and made no edits; web TypeScript noEmit exit 0; API build exit 0.
- `security:audit:all` no longer reports `fast-uri`; it remains FINDINGS for separate future `brace-expansion` work. Prod audit was not run and remains BLOCKED/not run.
- Accepted Full E2E proof for PR #155 returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. PR #155 is merged into `main` at `537c5833d799e1098eaf6638db4a8523c771797e`; no staging proof or real customer data use is included.

## 2026-05-30 - SEC-05 brace-expansion targeted override

- Added only root `pnpm.overrides["minimatch@10.2.5>brace-expansion"] = 5.0.6`; no broad `brace-expansion` override, fast-uri work, parent package bump, production source, test, deployment, secret, or credential change is included.
- `pnpm-lock.yaml` now resolves `minimatch@10.2.5` to `brace-expansion@5.0.6`; `minimatch@3.1.5` still resolves to `brace-expansion@1.1.14`.
- Validation: `pnpm.cmd install --lockfile-only --ignore-scripts` exit 0 with existing ESLint peer warnings; `git diff --check` exit 0; line-limit check report-only with `over-limit=65`; context-budget check returned `OK=509, WARN=3, HIGH WARN=0`; auto-cleanup was report-only and made no edits; web TypeScript noEmit exit 0; API build exit 0.
- `pnpm.cmd run security:audit:all` returned PASS and no longer reports `brace-expansion`. Prod audit was not run and remains BLOCKED/not run.
- PR #156 is merged to `main` at merge commit `72215d29e6e562b412cdf391227759fbc89000a0`; the brace-expansion targeted override is merged. Accepted Full E2E proof returned 157 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. Merged slice scope was package.json, pnpm-lock.yaml, and hook-required status docs; prod audit remains BLOCKED/not run, staging/pilot proof remains NOT AVAILABLE/BLOCKED and not claimed, and this docs correction is not a broad status-sync loop.

## 2026-06-01 - Public payment endpoint rate limiting

- Added endpoint-specific public payment rate limiting only for `GET /public/invoices/:token` and `POST /public/invoices/:token/payment-slips/upload`.
- Files changed: `apps/api/src/main.ts`, `apps/api/src/invoices/public-payment-rate-limit.ts`, `apps/web/e2e/payments/customer-payment-link-api.spec.ts`, `apps/web/e2e/helpers/customer-payment-link-api/cases-rate-limit.ts`, `apps/web/e2e/helpers/customer-payment-link-api/index.ts`, `apps/web/e2e/helpers/customer-payment-link-api/safety.ts`.
- The limiter is registered before upload parsing for the public upload route, returns a generic 429 response, uses `express-rate-limit` `ipKeyGenerator`, and hashes the public token before including it in the limiter key.
- Validation: `git diff --check` exit 0; line-limit/context-budget/auto-cleanup checks were report-only; web TypeScript noEmit exit 0; API build exit 0; accepted user-shell focused payment E2E returned 10 passed.
- No staff payment review API change, payment state transition change, auto-paid, auto-reconcile, OCR, bank API, gateway, real LINE sending, worker, scheduler, deployment, secrets, status-sync loop, staging proof, or pilot proof is included. PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; Full E2E proof was accepted later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.

## 2026-06-01 - Technician fixture branch alignment

- Fixed the technician job E2E fixture so isolated customer/job records are created in the authenticated technician branch instead of the default dispatcher branch.
- Files changed: `apps/web/e2e/helpers/test-fixtures.ts`.
- This keeps the public payment rate-limit implementation unchanged and does not change production technician API/auth/schema, payment state transitions, deployment, secrets, or real customer data behavior.
- Accepted focused proof from user PowerShell: direct Playwright focused technician run used `--workers=1`, reported `Running 8 tests using 1 worker`, and returned 8 passed, failed=0, skipped=0, did-not-run=0.
- Earlier payment limiter focused proof remains accepted: `apps/web/e2e/payments/customer-payment-link-api.spec.ts` returned 10 passed.
- Local static validation before commit returned `git diff --check` exit 0, web TypeScript noEmit exit 0, line-limit report-only `over-limit=65`, and context-budget report-only `OK=511, WARN=3, HIGH WARN=0`; `scripts/auto-cleanup.ps1` was not run because approval review blocked the mutating cleanup helper.
- PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; accepted Full E2E proof was recorded later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0, with no staging/pilot proof claimed.

## 2026-06-02 - Dispatcher actor/session explicit E2E fix

- Made dispatcher-intended E2E tests explicitly re-authenticate the shared API request as dispatcher after `createIsolatedTechnicianJobFixture(request)`.
- Files changed: `apps/web/e2e/jobs/job-detail-readonly.spec.ts`, `apps/web/e2e/technicians/technician-api-auth.spec.ts`.
- Accepted user-shell focused proof: `pnpm.cmd --dir apps/web exec playwright test --workers=1 --reporter=list e2e/jobs/job-detail-readonly.spec.ts e2e/technicians/technician-api-auth.spec.ts` returned 6 passed, failed=0, skipped=0, did-not-run=0.
- Local static validation before commit returned `git diff --check` exit 0, web TypeScript noEmit exit 0, line-limit report-only `over-limit=65`, context-budget report-only `OK=511, WARN=3, HIGH WARN=0`, and `scripts/auto-cleanup.ps1` report-only with no files modified.
- PR #157 is merged to `main` at `f077eebaa76deb305396ebcfc8f20ac1aeb34263`; accepted Full E2E proof was recorded later at 158 passed, failed=0, skipped=0, did-not-run=0, exitCode=0. No production API/auth/schema, payment limiter, deployment, secrets, diagnostics, assertion weakening, staging proof, or pilot proof is included.
- Added package script `security:audit:prod:enforce`
- Command is `powershell -ExecutionPolicy Bypass -File scripts/dependency-audit.ps1 -ProdOnly`
- Existing report-only scripts remain unchanged. No audit was run. No dependencies, lockfile, source, test, deployment, or secrets changes.
- Note: Future ENFORCEMENT_PASS requires separate user approval to run `pnpm.cmd run security:audit:prod:enforce`

## 2026-06-03 - PR 158 post-merge status

- Recorded PR #158 as merged into `main` with `security:audit:prod:enforce` now part of the main baseline.
- Kept the report-only audit scripts unchanged and preserved the boundary that no audit was run and no `ENFORCEMENT_PASS` is claimed.
- Kept the post-merge report as a separate docs commit, matching the PR #157 reporting pattern, and removed the co-author trailer from the PR #158 commit body.
- This docs commit changes only `docs/status/current-status.md` and `docs/status/work-log.md`; no package, script, source, test, fixture, deployment, or secrets files are changed.

## 2026-06-03 - Prod enforcement audit proof

- Recorded user PowerShell proof that `security:audit:prod:enforce` returned `ENFORCEMENT_PASS`.
- Evidence: report-only `False`, result `PASS`, pnpm audit exit code `0`, `AUDIT_EXIT_CODE: 0`, and no advisories found at audit-level low for prod mode.
- `security:audit:all` remains PASS from accepted evidence.
- Files changed: `docs/status/current-status.md`, `docs/status/work-log.md`.
- No package, lockfile, source, test, fixture, deployment, or secrets files changed; no audit rerun, E2E, staging proof, pilot proof, deploy readiness, commit to `main`, merge, or auto-merge is included.

## 2026-06-03 - Upload-root recovery evidence checklist

- Added docs-only operator evidence checklist fields for upload-root persistence, paired PostgreSQL plus upload-root backup artifacts, isolated restore target labels, restored `payment-slips/` and `job-photos/` sample checks, permissions, backup protection, and pass/fail criteria.
- Files changed: `docs/pilot-upload-storage-gate.md`, `docs/pilot-backup-restore-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/work-log.md`.
- No source code, scripts, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.

## 2026-06-03 - Pilot env CORS cookie evidence checklist

- Added docs-only operator evidence checklist fields for fixed pilot Web/API origins, CORS allowlist decision, HTTPS/TLS proof, production secure-cookie review, separate staging/pilot DB and upload-root labels, protected env/secret storage proof, no-secret-values review, operator/date fields, and pass/fail criteria.
- Files changed: `docs/pilot-secrets-env-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, `docs/status/work-log.md`.
- No source code, scripts, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.

## 2026-06-03 - Staff notification events read API

- Added protected API-only `GET /notifications/events` for OWNER/ADMIN staff to list latest branch-scoped `NotificationEvent` metadata.
- The endpoint selects metadata only: id, type, entityType, entityId, status, timestamps, processedAt, errorMessage, and createdByUserId. It does not return raw `payloadJson`, `dedupeKey`, branch-wide public data, LINE tokens, payment URLs, object keys, or storage paths.
- Added safe `status` and `type` filters plus limit handling with default 50 and hard max 100.
- Added focused E2E coverage for unauthenticated rejection, non-OWNER/ADMIN rejection, OWNER/ADMIN access, branch scope, raw-payload omission, no status mutation, and no public endpoint.
- Updated the existing payment notification outbox safety gate with exact paths for this slice and exact untracked-file status parsing; broad/obsolete allowlist entries were removed instead of broadening the gate.
- Files changed: `apps/api/src/app.module.ts`, `apps/api/src/notifications/notification-events.controller.ts`, `apps/api/src/notifications/notification-events-read.service.ts`, `apps/web/e2e/notifications/notification-events-api-auth.spec.ts`, `apps/web/e2e/helpers/notification-events-api-auth/*`, `apps/web/e2e/helpers/payment-notification-outbox/safety.ts`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- Local/static validation: `git diff --check` exit 0; `scripts/check-line-limit.ps1` exit 0 report-only with `over-limit=68`; `scripts/check-context-budget.ps1` exit 0 report-only with `OK=524, WARN=3, HIGH WARN=0`; `scripts/auto-cleanup.ps1` exit 0 report-only with no files modified; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` exit 0; `pnpm.cmd --dir apps/api run build` exit 0 with `nest build`.
- Accepted user PowerShell focused proof: `pnpm.cmd --dir apps/web exec playwright test --workers=1 --reporter=list e2e/notifications/notification-events-api-auth.spec.ts` returned 5 passed in 1.4s with no skipped tests shown.
- Accepted user PowerShell regression proof: first `payment-notification-outbox.spec.ts` rerun hit a transient Prisma engine connection error; the second rerun returned 7 passed in 1.7s with no skipped tests shown.
- Accepted user PowerShell full Playwright direct-run proof: `pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list` showed `Running 163 tests using 1 worker` and `163 passed (1.2m)`; no failed/skipped/did-not-run were shown in the provided Playwright summary.
- No real LINE sending, worker/scheduler/retry/backoff/dead-letter behavior, NotificationEvent processing/status mutation, public endpoint, payment/invoice/job state transition change, audit/deploy, runtime start by agent, push, PR, merge, secrets/env value access, or real customer data use is included.
- Full Playwright direct-run proof is local-only; no staging/pilot/production readiness is claimed.

## 2026-06-03 - Backup restore operator runbook

- Added docs-only backup/restore operator runbook for controlled pilot planning.
- Files changed: `docs/pilot-backup-restore-runbook.md`, `docs/pilot-backup-restore-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- The runbook keeps proof fields blank/evidence-required and records labels only for PostgreSQL backup artifacts, upload-root artifacts, isolated restore targets, owner/operator fields, sample `payment-slips/` and `job-photos/` restore checks, permissions, backup protection, and pass/fail criteria.
- No scripts, source code, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, or merge is included.
- Real customer data remains BLOCKED and controlled pilot rehearsal remains NO-GO.
- Next step: operator must perform and record the restore drill with allowed labels/proof references only before any READY claim.

## 2026-06-03 - PaymentIntent expiry event design note

- Added docs-only design guidance for deferred `PAYMENT_INTENT_EXPIRED` notification eventing.
- Files changed: `docs/payments/payment-intent-expiry-event-design.md`, `docs/payments/payment-trust-reconciliation-roadmap.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- The design note defines future internal outbox semantics, dedupe key guidance, payload allowlist/forbidden fields, hard boundaries, and future implementation gates.
- No source code, Prisma schema, enum, migration, producer, runtime/app start, secrets/env access, audit, E2E, deploy, push, PR, merge, real LINE sending, worker/scheduler/retry/backoff/dead-letter behavior, NotificationEvent processing/status mutation, or payment/invoice/job state transition change is included.
- Real customer data remains BLOCKED and staging/pilot/production readiness is not claimed.
- Next step: require a separate approved schema/code design gate before any implementation of `PAYMENT_INTENT_EXPIRED`.

## 2026-06-03 - Stale technician photo nosniff docs cleanup

- Cleared the stale upload-storage note that said technician photo `nosniff`
  was not confirmed.
- Files changed: `docs/pilot-upload-storage-gate.md`,
  `docs/status/current-status.md`, and `docs/status/work-log.md`.
- Result: protected technician/job photo responses are now documented as having
  local-only `X-Content-Type-Options: nosniff` proof, while upload-root
  persistence, paired backup/restore evidence, and real customer data remain
  operator-gated.
- Validation: `git diff --check` passed; `scripts/check-line-limit.ps1`
  passed report-only with `over-limit=68`; `scripts/check-context-budget.ps1`
  passed warning-only with `OK=524, WARN=3, HIGH WARN=0`;
  `scripts/auto-cleanup.ps1` passed report-only with no files modified.
- Not done: no source, tests, runtime, secrets/env access, audit, E2E, deploy,
  push, PR, or merge.
- Next step: commit exact docs files.

## 2026-06-04 - Notification events read-only UI

- Added Owner/Admin read-only web UI for protected notification event metadata, plus focused UI E2E coverage and exact safety allowlist paths.
- Files changed: `apps/web/app/notifications/events/*`, `apps/web/e2e/notifications/notification-events-ui.spec.ts`, `apps/web/e2e/helpers/notification-events-api-auth/safety.ts`, and `docs/status/work-log.md`.
- Evidence: static/type checks passed; user PowerShell proof showed UI focused E2E 4 passed and API focused E2E 5 passed with no skipped tests shown.
- Boundaries: no LINE sending, worker/scheduler, payment automation, NotificationEvent processing/status mutation, delivery-proof claim, payment-proof claim, deploy, secrets, or real customer data.
- Not done: full E2E was not run before commit; no current-status update, baseline sync, push, PR, merge, staging, pilot, or production readiness claim.
- Next step: commit the slice, then run full local E2E before any push/PR.

## 2026-06-04 - Pilot env preflight checklist

- Tightened the docs-only pilot env/CORS/cookie preflight checklist with label-only operator evidence fields, never-paste boundaries, localhost/placeholder proof warnings, and explicit pass/fail criteria.
- Files changed: `docs/pilot-secrets-env-gate.md`, `docs/pilot-rehearsal-prerequisite-audit.md`, `docs/status/current-status.md`, and `docs/status/work-log.md`.
- No runtime source, CORS/cookie/auth/env implementation, deploy/staging config, scripts, E2E, secrets/env value access, staging proof, pilot proof, production readiness claim, status-sync, baseline update, or real customer data use is included.

## 2026-06-07 - Payment trust Thai copy cleanup

- Polished Thai payment trust copy across staff invoice payment evidence, public payment upload, and pending payment review guidance.
- Files changed: `apps/web/app/invoices/InvoiceOperationalNextAction.tsx`, `apps/web/app/invoices/InvoicePaymentDecisionNote.tsx`, `apps/web/app/invoices/InvoicePaymentHistory.tsx`, `apps/web/app/invoices/InvoicePaymentInstructions.tsx`, `apps/web/app/invoices/InvoicePaymentReviewActions.tsx`, `apps/web/app/invoices/InvoicePaymentReviewResultMessage.tsx`, `apps/web/app/invoices/InvoicePaymentSlipForm.tsx`, `apps/web/app/invoices/InvoicePaymentVerifyConfirmation.tsx`, `apps/web/app/invoices/invoice-status.ts`, `apps/web/app/pay/[token]/PublicPaymentEvidenceNote.tsx`, `apps/web/app/pay/[token]/PublicPaymentSlipForm.tsx`, `apps/web/app/payments/review/PendingPaymentReviewGuidance.tsx`, focused invoice/payment E2E assertions, exact safety metadata, and hook-required status docs.
- Validation: `git diff --check` passed; line/context/auto-cleanup scripts passed report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` passed. Accepted user PowerShell focused E2E proof: invoices UI 8 passed, customer payment page 4 passed, pending payment review queue 5 passed, customer payment happy path 1 passed; no failed/skipped/did-not-run shown.
- Boundaries: UI/copy-only Thai payment trust cleanup; no API, Prisma schema, invoice/payment state transition, auth/RBAC, branch scope, route/fetch URL/HTTP method, upload/token/verify/reject behavior, OCR, gateway, bank API, auto-paid, auto-reconcile, PromptPay QR, LINE, deploy, secrets/env access, legal/tax/accounting claim, status-sync, or baseline/HEAD update.
- Airbiz remains local/dev MVP and controlled-pilot candidate only; real customer data remains BLOCKED. No staging, pilot, production, or real customer data readiness is claimed.
- Next step: commit this PR-prep branch, run full local E2E only when DB/API/Web runtime supports it, then push/open PR only if full E2E returns failed=0, skipped=0, did-not-run=0, exitCode=0.

## 2026-06-07 - Job access-denied Thai copy cleanup

- Polished Thai access-denied copy for job detail and technician workload/detail unauthorized states, including mojibake back-link cleanup.
- Files changed: `apps/web/app/jobs/[id]/page.tsx`, `apps/web/app/technician/jobs/[technicianId]/page.tsx`, `apps/web/app/technician/jobs/[technicianId]/[jobId]/page.tsx`, `apps/web/e2e/jobs/jobs-auth.spec.ts`, `apps/web/e2e/technicians/technician-route-auth.spec.ts`, and hook-required status docs.
- Validation: static/type checks passed, including `git diff --check`, report-only line/context/auto-cleanup scripts, and `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`.
- Accepted user PowerShell focused proof: jobs/technician auth focused E2E returned 7 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Boundaries: copy-only Thai access-denied and E2E assertion sync; no auth/RBAC, branch scope, route behavior, redirect, API/fetch, DB/schema, job status transition, technician access logic, payment, LINE, deploy, status-sync, or baseline/HEAD update.
- Airbiz remains local/dev MVP and controlled-pilot candidate only; real customer data remains BLOCKED. No staging, pilot, production, or real customer data readiness is claimed.
- Next step: commit this PR-prep branch, run full local E2E only when DB/API/Web/auth runtime supports it, then push/open PR only if full E2E returns failed=0, skipped=0, did-not-run=0, exitCode=0.

## 2026-06-08 - Nav/root Thai truthful copy cleanup

- Polished global Nav and root local entry copy to use Thai-first operational wording for Airbiz as a local/dev MVP workspace.
- Files changed: `apps/web/components/Nav.tsx`, `apps/web/app/page.tsx`, and hook-required status docs.
- Validation: static/type checks passed, including `git diff --check`, report-only line/context/auto-cleanup scripts, and `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json`.
- Browser/runtime E2E was not run and is not claimed.
- Boundaries: copy-only Thai Nav/root truthful copy cleanup; no route/href, auth/RBAC, branch scope, API/DB, payment/job/technician behavior, LINE sending, notification worker/scheduler/retry, storage/signed URL behavior, design token import, visual system overhaul, deploy, status-sync, or baseline/HEAD update.
- Airbiz remains local/dev MVP and controlled-pilot candidate only; real customer data remains BLOCKED. No staging, pilot, production, or real customer data readiness is claimed.

## 2026-06-11 - Job status Thai label cleanup local validation checkpoint

- Added display-only Thai labels for JobStatus UI surfaces and updated exact E2E assertions that read human-facing status text.
- Files changed: `apps/web/app/shared/job-status.ts`, job/dashboard/technician/reports/customer status display files, focused E2E assertions, and hook-required status docs.
- Validation before commit: `git diff --check` passed with CRLF warnings only; line/context/auto-cleanup scripts passed report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` passed.
- Accepted user PowerShell focused proof: `jobs-summary.spec.ts --workers=1` returned 2 passed; non-reports focused set returned 13 passed.
- Reports focused E2E is pending until after the human-approved local validation commit because `reports-service-jobs-summary` blocks dirty app paths with `git-status-blocked`; full local E2E is also pending.
- Boundaries: display-only labels and assertion sync; no enum/API/PATCH/query/filter/`<option value>`, Prisma schema, status transition, technician mutation, auth/RBAC, branch scope, payment, LINE, deploy, status-sync, baseline update, staging/pilot/production readiness, or real customer data readiness change.
- Next step: commit the single approved local validation checkpoint, verify clean tree, then run reports focused E2E and full local E2E before any PR.

## 2026-06-11 - Customer detail prefilled create job local validation checkpoint

- Added customer detail links that carry customer/location/unit context into `/jobs`, plus a create-job prefill flow that applies IDs only after branch-scoped option loading.
- Files changed: customer detail link components, jobs create-form prefill modules, `apps/api/src/jobs/jobs-form-options.service.ts`, focused `jobs-api-auth` E2E helpers/spec, exact safety metadata, and hook-required status docs.
- The existing `customer-relations` endpoint now returns the selected branch-scoped customer option as read-only form option data; `POST /jobs` validation remains unchanged.
- Validation: `git diff --check` passed; line/context/auto-cleanup scripts passed report-only; `pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json` passed; `pnpm.cmd --filter api build` passed.
- Accepted user PowerShell focused proof: `pnpm.cmd --filter web test:e2e -- e2e/jobs/jobs-api-auth.spec.ts --workers=1 --reporter=line` returned 11 passed, failed=0, skipped=0, did-not-run=0, exitCode=0.
- Full E2E is pending until after the approved local validation commit because `scripts/full-e2e-local.ps1 -Run` blocked on the dirty implementation tree.
- Boundaries: no schema/migration, Prisma schema change, POST `/jobs` validation change, auth/RBAC/session change, payment, LINE, deploy, status-sync, baseline update, staging/pilot/production readiness, or real customer data readiness.
- Next step: commit this single local validation checkpoint, verify clean tree, then request user full local E2E proof before any PR.
