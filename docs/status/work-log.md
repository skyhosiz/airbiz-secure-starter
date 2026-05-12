# บันทึกงาน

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
