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

### 2026-05-08
- งานที่ทำ:
  - implemented Service Jobs Drilldown Table
- ไฟล์ที่แก้:
  - `apps/api/src/reports/reports.controller.ts`
  - `apps/api/src/reports/reports.service.ts`
  - `apps/web/app/reports/service-jobs-summary/page.tsx`
  - `apps/web/e2e/reports-service-jobs-summary.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - added `GET /reports/service-jobs-summary/jobs`
  - added read-only branch-scoped report rows
  - reused the same filters as the summary report
  - no export/PDF/chart/revenue reporting or branch selector was added
- หลักฐาน:
  - คำสั่ง:
    - `pnpm.cmd --filter web exec playwright test e2e/reports-service-jobs-summary.spec.ts --workers=1 --reporter=list`
    - `pnpm.cmd --filter api build`
    - `pnpm.cmd --filter web exec tsc --noEmit`
    - `git diff --check`
  - output/log:
    - focused E2E reported `6 passed, 0 failed, 0 skipped`
    - API build passed
    - web `tsc --noEmit` passed
    - `git diff --check` passed
- สิ่งที่ยังไม่ได้ทำ:
  - not pushed
- next step:
  - commit the approved drilldown slice locally

### 2026-05-08
- งานที่ทำ:
  - added safe local workflow automation scripts
- ไฟล์ที่แก้:
  - `.gitignore`
  - `scripts/clean-generated.ps1`
  - `scripts/verify-worktree-safe.ps1`
  - `scripts/run-validation.ps1`
  - `scripts/prepare-pr-summary.ps1`
  - `scripts/run-workflow-gate.ps1`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - added `.gitignore` coverage for generated artifacts
  - added safe cleanup, worktree safety, validation, PR summary, and workflow gate helpers
  - auto-commit helper is local-only, branch-only, validation-gated, and allow-list staged
  - no app source behavior, DB behavior, migration, auto-push, or auto-merge behavior changed
- หลักฐาน:
  - คำสั่ง:
    - `powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/verify-worktree-safe.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/run-workflow-gate.ps1 -Mode Validate`
    - `git diff --check`
  - output/log:
    - cleanup script passed
    - worktree safety script passed
    - validation script passed with Playwright not attempted
    - workflow gate validate mode passed with Playwright not attempted
    - `git diff --check` passed
- สิ่งที่ยังไม่ได้ทำ:
  - no push
  - no PR creation
  - no package.json shortcuts
  - no CI/GitHub Actions changes
- next step:
  - commit the approved workflow automation slice locally

### 2026-05-08
- งานที่ทำ:
  - reduced active agent/status context bloat
- ไฟล์ที่แก้:
  - `AGENTS.md`
  - `docs/agent/context-budget-rules.md`
  - `docs/agent/docs/status-and-worklog-rules.md`
  - `docs/agent/workflow-rules.md`
  - `docs/agent/workflow/task-execution.md`
  - `docs/agent/testing-and-verification-rules.md`
  - `docs/agent/testing/verification-rules.md`
  - `scripts/check-context-budget.ps1`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
  - `docs/status/archive/2026-04.md`
  - `docs/status/archive/2026-05.md`
- ผลลัพธ์:
  - trimmed `AGENTS.md` into a short router / operating contract
  - added warning-only context budget rules and script
  - archived old status/work-log content without summarizing or truncating archived text
  - kept active status docs current/recent only
  - no application source behavior, DB/migration behavior, or E2E behavior changed
- หลักฐาน:
  - คำสั่ง:
    - `powershell -ExecutionPolicy Bypass -File scripts/check-context-budget.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/clean-generated.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/verify-worktree-safe.ps1`
    - `powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1`
    - `git diff --check`
    - `pnpm.cmd --filter api build`
    - `pnpm.cmd --filter web exec tsc --noEmit`
  - output/log:
    - context budget check passed and remained warning-only
    - cleanup and worktree safety checks passed
    - validation script passed with Playwright not attempted
    - `git diff --check` passed
    - API build passed
    - web `tsc --noEmit` passed
- สิ่งที่ยังไม่ได้ทำ:
  - no E2E refactor
  - no app source refactor
  - no push
- next step:
  - commit the approved context hygiene slice locally

### 2026-05-10
- งานที่ทำ:
  - extracted shared E2E safety-gate helper
- ไฟล์ที่แก้:
  - `apps/web/e2e/helpers/safety-gate.ts`
  - `apps/web/e2e/mfa-setup-ui.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - moved repo-root lookup, git status parsing, allowed dirty path filtering, local/dev DB guard, API health reachability, and web login reachability primitives into a shared helper
  - updated only `mfa-setup-ui.spec.ts`
  - no app behavior changed
  - no DB schema or migration changed
- หลักฐาน:
  - คำสั่ง:
    - `git diff --check`
    - `pnpm.cmd --filter api build`
    - `pnpm.cmd --filter web exec tsc --noEmit`
    - `powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1 -PlaywrightSpec e2e/mfa-setup-ui.spec.ts`
  - output/log:
    - `git diff --check` passed
    - API build passed
    - web `tsc --noEmit` passed
    - focused E2E reported `4 passed, 0 failed, 0 skipped`
- สิ่งที่ยังไม่ได้ทำ:
  - no push
  - no other E2E specs updated
- next step:
  - commit the focused E2E helper extraction locally

### 2026-05-10
- งานที่ทำ:
  - applied shared E2E safety-gate helper to `mfa-totp-auth.spec.ts`
- ไฟล์ที่แก้:
  - `apps/web/e2e/mfa-totp-auth.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - replaced duplicated inline safety-gate code with shared helper calls
  - kept `ALLOWED_DIRTY_PATHS` visible in the spec
  - no MFA assertions, fixture builders, cookie/session assertions, app behavior, DB schema, or migrations changed
- หลักฐาน:
  - คำสั่ง:
    - `powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1 -PlaywrightSpec e2e/mfa-totp-auth.spec.ts`
  - output/log:
    - validation passed
    - focused E2E reported `7 passed, 0 failed, 0 skipped`
- สิ่งที่ยังไม่ได้ทำ:
  - no push
  - no other E2E specs updated
- next step:
  - continue one-spec-at-a-time safety-gate extraction only after approval
