# บันทึกงาน

- docs: sync current status baseline to 9053ecb (stale f077eebaa -> 9053ecbdd; docs-only; no source/tests/secrets/audit/E2E/deploy)

หมายเหตุ archive:
- historical dated sections are archived under `docs/status/archive/`.
- April 2026 active-log sections moved to `docs/status/archive/2026-04.md`.
- May 2026 historical sections and the pre-hygiene current-status snapshot moved to `docs/status/archive/2026-05.md`.
- [May and June 2026 work-log archive index](archive/work-log-2026-05-to-2026-06-index.md).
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

## 2026-12-05 - Restore the portfolio documentation gate

- Updated the status baseline to verified remote `main` and separated historical audit PASS evidence from current findings.
- Moved 137 complete work-log entries to 14 archive parts, retaining four recent entries and the template.
- Updated `scripts/check-doc-references.ps1` to handle the inline archive filename template and work on Windows PowerShell.
- Verified the archived content and order against Git and ran the documentation checker and `git diff --check`.
- Next: address dependency advisories and verify the resulting runtime separately.

## 2026-12-05 - Prepare the portfolio README

- Rewrote `README.md` in English with an architecture diagram, local setup, security boundaries, and engineering workflow links.
- Documentation reference validation and `git diff --check` passed.
- Next: complete dependency and runtime validation as separate changesets.

## 2026-12-05 - Restore API startup for dependency validation

- The isolated run completed migration and synthetic seeding but stopped before Playwright. API stderr showed `MODULE_NOT_FOUND` for `express` from the compiled entry point.
- Declared `express@5.3.0` in the API workspace, matching the Nest adapter. Frozen install, Prisma generation, API/Web builds, and direct module resolution passed.
- Local production enforcement reported 0 advisories. The full dependency inventory has 5 moderate development findings in glob/minimatch.
- Next: rerun focused, critical-flow, and full E2E in the isolated environment before publishing the patch.

## 2026-12-05 23:36 ICT - Record portfolio runtime validation

- Recorded user-shell evidence for `59181f4cc2fd187dede89ca5a2102f0de9d68736`: focused 23 passed, critical flows 14 passed, full suite 167 passed; each run had 0 failed, 0 skipped, 0 flaky, and exit 0. Local JSON report counts matched the terminal summary.
- Frozen install, Prisma generation, API/Web builds, Express loading, health checks, isolated PostgreSQL migrations, and synthetic fixture setup completed.
- Production dependency audit enforcement returned PASS with 0 advisories and Gitleaks found no leaks in the patch range. Five moderate dev-only glob/minimatch findings remain.
- Updated `README.md` and the two status docs without changing the tested runtime files. No staging or deployment proof was collected.
- Merge remains blocked by lint. The separate lint worktree passes API lint but still has 3 Web errors. Clear the lint gate without weakening rules, revalidate the changed runtime, then verify the dependency audit on remote `main` after merge.

## 2026-12-05 - Restore the portfolio lint gate

- Installed API/Web flat ESLint configs and resolved errors in application components and test fixtures. Split the staff payment-link, MFA recovery-code, and shared E2E fixture modules without changing endpoint authorization, payment decisions, or fixture safety gates.
- API lint passed; Web lint passed with one retained warning for the direct session-protected job photo request. API/Web builds and type checks passed. Production dependency enforcement found 0 advisories; 5 moderate findings remain on the dev-only `@nestjs/cli > glob` and `@nestjs/cli > glob > minimatch` paths.
- Run focused, critical-flow, and full Playwright on the clean lint checkpoint before updating or merging PR #176. Prior runtime evidence does not cover these changes.

## 2026-12-05 23:55 ICT - Verify the portfolio release candidate

- User-shell evidence for `07d8b026096db5568105a263c1cfb6620891c7e9`: focused 33, critical flows 14, and full 167 passed, all with 0 failed, skipped, or flaky and exit 0. JSON counts matched the terminal results.
- Frozen install, Prisma generation, API/Web builds, Express loading, health gates, isolated PostgreSQL migrations, and synthetic setup completed. Git object integrity, candidate manifest, Gitleaks, and production dependency audit enforcement passed.
- Recorded the evidence in the status docs without changing the tested runtime. Web lint retains one protected-photo warning; 5 moderate development-only glob/minimatch advisories remain. No staging or production runtime was verified.

## 2026-12-13 - Refresh PR #173 and fix job prefill

- Integrated main into PR #173 and updated the customer link, job options hook and Playwright tests.
- Builds, type checks and lint passed with one existing warning. Eight simulated tests passed. Run focused and full E2E before merge.
