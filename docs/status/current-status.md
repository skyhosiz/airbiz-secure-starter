# Current Project Status

## Dashboard Unassigned Jobs Section
- Status: implemented and locally validated
- `/dashboard` now shows a read-only section named `งานที่ยังไม่ระบุช่าง`.
- The section is derived only from the existing `GET /jobs` payload by checking jobs without `technician`.
- `apps/web/e2e/dashboard-metrics.spec.ts` now verifies the section from real API data.
- Latest validation:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `pnpm --filter web exec playwright test e2e/dashboard-metrics.spec.ts`
  - `pnpm --filter web test:e2e`
  - output: dashboard metrics spec `1 passed`; full E2E suite `9 passed`
- No backend, schema, auth, styles, dependency, config, endpoint, sorting, date math, overdue, or SLA logic was changed.

## Docs Reference Check
- Status: expanded and locally validated
- Added lightweight PowerShell docs reference checker:
  - `scripts/check-doc-references.ps1`
- The checker scans:
  - `AGENTS.md`
  - `README.md`
  - `docs/**/*.md`
- The checker validates local Markdown links plus inline/bare references to:
  - `AGENTS.md`
  - `docs/**/*.md`
- Latest validation:
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1`
  - output: `Documentation references OK: checked 29 files.`
- No production code, test code, schema, dependency, auth, config, or runtime behavior was changed.

## Agent Policy Partitioning
- Status: migrated and ready for validation/commit
- `AGENTS.md` is now the canonical routing map for agent behavior.
- Agent policy details are partitioned into domain modules under:
  - `docs/agent/core.md`
  - `docs/agent/workflow/`
  - `docs/agent/testing/`
  - `docs/agent/ui/`
  - `docs/agent/architecture/`
  - `docs/agent/repo/`
  - `docs/agent/docs/`
- Legacy flat companion files under `docs/agent/*.md` are compatibility pointers only.
- Governance docs `docs/01-09` remain canonical project/governance references and were not rewritten.
- No production code, test code, schema, dependency, or runtime behavior was changed.
- Work-log archival was not included; it should remain a separate cleanup if needed.

## Job Detail Readonly E2E Coverage
- สถานะ: verified และพร้อม commit
- เพิ่ม E2E read-only สำหรับ `/jobs/[id]` ที่ `apps/web/e2e/job-detail-readonly.spec.ts`
- test นี้ตรวจ relation หลักของหน้า job detail จากข้อมูลจริง:
  - `status`
  - `serviceType`
  - `customer.fullName`
  - `serviceLocation.label`
  - `technician.fullName` เมื่อมี technician
- แยก responsibility จาก `job-detail-evidence.spec.ts`:
  - `job-detail-readonly.spec.ts` ตรวจ relation หลักของหน้า detail
  - `job-detail-evidence.spec.ts` ตรวจ section `สรุปหลักฐานงานช่าง` โดยตรง
- หลักฐานล่าสุด:
  - `pnpm --filter web exec playwright test e2e/job-detail-readonly.spec.ts` ผ่าน `1 passed`
  - `pnpm --filter web test:e2e` ผ่าน `9 passed`

## Dashboard Error-State E2E Lesson Learned
- สถานะ: blocker ถูกยอมรับและ cleanup แล้ว
- เป้าหมายเดิมคือเพิ่ม E2E สำหรับ `/dashboard` ตอน `GET /jobs` fail
- วิธีที่ทดลองคือใช้ Playwright `page.route('**/jobs')` เพื่อ mock API ให้ตอบ fail
- ผลลัพธ์จริง: mock flag ไม่ถูก trigger (`interceptedJobsRequest = false`)
- สาเหตุ: `/dashboard` เป็น SSR/Server Component และเรียก `GET /jobs` ผ่าน server-side `fetch()` ของ Next server
- ข้อจำกัดสำคัญ: Playwright `page.route()` intercept request ฝั่ง browser/page แต่ไม่ครอบ server-side fetch ของ SSR ใน architecture ปัจจุบัน
- การ fail นี้เป็น verify setup limitation ไม่ใช่ app fail
- ไม่ commit failing test และไม่มี E2E error-state test ค้างใน repo
- cleanup แล้ว:
  - ลบ `apps/web/e2e/dashboard-error-state.spec.ts`
  - restore `apps/web/test-results/.last-run.json`
  - `git status --short` กลับมา clean ก่อนอัปเดต status docs
- next step ที่ปลอดภัยกว่า:
  - เลือกงาน read-only ที่ verify ได้จริงโดยไม่ต้อง mock SSR fetch
  - หรือทำ proposal แยกสำหรับ SSR error-state test strategy ถ้าต้องการพิสูจน์ degraded path แบบ automated จริง

## Dashboard Metrics E2E Update
- สถานะ: เตรียม commit หลัง E2E verify แล้ว
- เพิ่ม E2E read-only สำหรับ `/dashboard` ที่ `apps/web/e2e/dashboard-metrics.spec.ts`
- test preflight ผ่าน `GET /jobs`
- test assert metric `EN_ROUTE`, `COMPLETED`, `CANCELLED` จาก count จริงของ API
- test assert section `งานที่กำลังดำเนินการ`
- test assert นิยามว่า section นี้นับจาก `EN_ROUTE` + `IN_PROGRESS`
- หลักฐาน E2E:
  - `pnpm --filter web test:e2e` ผ่าน `8 passed` รอบแรก
  - `pnpm --filter web test:e2e` ผ่าน `8 passed` รอบสอง
- working tree ก่อนอัปเดต status docs:
  - `?? apps/web/e2e/dashboard-metrics.spec.ts`

## Dashboard Advanced Metrics Update
- สถานะ: เตรียม commit หลัง verify แล้ว
- `/dashboard` เพิ่ม metric read-only จาก `GET /jobs`:
  - `EN_ROUTE`
  - `COMPLETED`
  - `CANCELLED`
- `/dashboard` เพิ่ม section `งานที่กำลังดำเนินการ`
- section `งานที่กำลังดำเนินการ` derive จาก `EN_ROUTE` + `IN_PROGRESS` เท่านั้น
- ไม่ได้เพิ่ม overdue, SLA, date math, sorting logic, endpoint, schema, auth, dependency หรือ CSS class ใหม่
- หลักฐาน compile:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
- หลักฐาน API smoke:
  - `GET /jobs` ได้ `total = 12`, `EN_ROUTE = 3`, `IN_PROGRESS = 2`, `COMPLETED = 0`, `CANCELLED = 0`, `active = 5`
- หลักฐาน HTML/content smoke:
  - `/dashboard` ตอบ `StatusCode 200`
  - content มี `EN_ROUTE`, `COMPLETED`, `CANCELLED`, `งานที่กำลังดำเนินการ`, และนิยาม `นับเฉพาะงานสถานะ EN_ROUTE และ IN_PROGRESS จาก GET /jobs เท่านั้น`

## README Workflow Onboarding Update
- สถานะ: กำลังเตรียม commit
- `README.md` เพิ่ม section `Workflow และ Pre-commit Hook`
- `README.md` เพิ่ม section `Workflow การทำงานต่อ 1 ก้อน`
- เป็น docs-only patch และยังไม่มี runtime change
- หลักฐาน: `git diff -- README.md`
- สถานะ working tree ล่าสุดจาก `git status --short`:
  - `M README.md`
  - `?? apps/api/tsconfig.tsbuildinfo`
- ต้องห้าม stage หรือ commit `apps/api/tsconfig.tsbuildinfo`

อัปเดตล่าสุด: 2026-04-21

## สถานะล่าสุด
- ระบบหลักฝั่ง customer/jobs/technician เดินได้ในระดับ local runtime
- technician flow มี detail, notes, status update, checklist UI aid, photo upload/view แบบ dev-only และ completion evidence summary
- `/jobs/[id]` แสดง completion evidence summary แบบ read-only ได้
- repo มี `docs/agent/workflow-rules.md` สำหรับ Workflow & Anti-Hallucination Rules
- `AGENTS.md` บังคับใช้ Human-in-the-loop validation สำหรับการอัปเดตสถานะและการ commit
- repo มี pre-commit hook แบบ version-controlled ที่ `hooks/pre-commit`
- repo มี manual install script ที่ `scripts/install-hooks.sh`
- install script และ hook smoke test ผ่านแล้วในระดับ local git workflow
- workflow ตอนนี้มี enforcement จริงก่อน commit สำหรับ status docs, blocked files และ whitespace gate
- E2E ล่าสุดผ่านครบ 7 tests ตามหลักฐานจาก `pnpm --filter web test:e2e`
- `/dashboard` เป็น read-only operational dashboard จาก `GET /jobs`

## ทำเสร็จแล้ว
- read-only dashboard จาก jobs API (total, scheduled, in-progress, unassigned + job list)
- persistent project status docs:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- workflow anti-hallucination rules:
  - `docs/agent/workflow-rules.md`
- AGENTS rule บังคับให้อัปเดต status docs หลังจบทุกก้อนงาน
- AGENTS rule บังคับใช้ `docs/agent/workflow-rules.md` สำหรับ human-in-the-loop validation
- distributed pre-commit hook:
  - `hooks/pre-commit`
  - `scripts/install-hooks.sh`
- local install + smoke test ของ pre-commit hook
- `/customers` list และ create customer
- create service location และแสดง service locations ใน customer flows
- `/customers/[id]` detail จากข้อมูลจริง
- Aircon Unit read/create/edit ใต้ `/customers/[id]`
- `/jobs` list, create job, update job status
- `/jobs/[id]` detail จากข้อมูลจริง พร้อม relation ที่อ่านรู้เรื่อง
- optional Aircon Unit ใน job flow
- technician jobs list แบบ mobile-first read-only
- technician job detail
- technician notes update
- technician status update รวมถึง `COMPLETED`
- checklist UI aid แบบ local-only
- photo metadata section, photo upload dev-only, protected photo view dev-only
- completion evidence summary บนหน้า technician job detail
- completion evidence summary บนหน้า `/jobs/[id]`
- Playwright E2E:
  - customers page loads
  - edits an aircon unit from customer detail
  - technician notes
  - technician status
  - technician photo upload
  - technician photo view
  - job detail evidence

## กำลังทำ
- ไม่มี runtime feature patch ค้างใน snapshot นี้

## ยังไม่ทำ
- auth / authorization / session
- signed URL จริงสำหรับรูป
- S3-compatible storage production path
- photo delete
- persisted checklist
- photo preview flow ระดับ production-safe
- signature / invoice / payment
- CI/CD integration สำหรับ E2E
- state transition policy ที่ซับซ้อนกว่า enum validation ปัจจุบัน

## ความเสี่ยงค้าง
- photo upload/view ยังเป็น dev-only และ not production-safe
- local upload storage ยังพึ่ง `UPLOAD_LOCAL_DIR`
- ยังไม่มี signed URL / S3 / metadata sanitization ระดับ production
- checklist ยังเป็น local-only จึงห้ามสื่อว่าถูกบันทึกแล้ว
- auth และ authorization ยังไม่ถูกทำ จึงยังไม่พร้อมเปิดใช้งานจริงนอก local trusted environment
- pre-commit enforcement ยังเป็น manual install ต่อเครื่อง ยังไม่ใช่ CI-level enforcement

## ขั้นถัดไปที่ปลอดภัยที่สุด
- ใช้ state machine จาก `docs/agent/workflow-rules.md` กับทุกก้อนที่เป็น “สรุปงาน / อัปเดต status / เตรียม commit”
- อัปเดต/สื่อสารขั้นตอนติดตั้ง hook ให้ทุกเครื่องในทีมรัน `scripts/install-hooks.sh` หลัง clone
- ถ้าจะยกระดับ enforcement ต่อ ให้ทำ CI/check ฝั่ง server แยกอีกก้อน โดยไม่เปลี่ยน behavior ของ local hook
- ถ้าจะต่อเรื่องรูป: ทำ proposal/approval pack สำหรับ production photo storage, signed URL, security policy, EXIF handling, rollback/degraded mode
- ถ้าจะต่อ feature หลัก: เริ่มก้อนที่ไม่แตะ auth ก่อน เช่น completion/dispatcher visibility เพิ่มเติม หรือ operational dashboard metrics ระดับ advanced

## สถานะการพิสูจน์ล่าสุด
- Compile:
  - web TypeScript ผ่านในก้อนล่าสุดที่ตรวจ
- Local git hook smoke:
  - install script รันสำเร็จ
  - `.git/hooks/pre-commit` ถูก copy จาก repo source จริง
  - commit ถูก block จริงเมื่อ stage status docs ไม่ครบ
- Staged diff proof:
  - `git diff --staged` แสดง rule ใหม่ใน `AGENTS.md`
  - `git diff --staged` แสดงไฟล์ใหม่ `docs/agent/workflow-rules.md`
- API smoke:
  - notes/status/photo upload/photo view และ `/jobs/[id]` evidence fields ถูกพิสูจน์จาก PowerShell smoke ใน thread
- HTML/content smoke:
  - technician detail และ `/jobs/[id]` evidence summary ถูกพิสูจน์แล้ว
  - `/dashboard` ตอบ `200` และมีข้อความ `Dashboard`, `งานทั้งหมด`, `SCHEDULED`, `IN_PROGRESS`, `ยังไม่ระบุช่าง`, `รายการงาน`, `แสดงตัวอย่าง 5 งานจากระบบ`
  - ตอน API ปิด `/dashboard` ยังตอบ `200` และแสดง error state จริง (`ยังโหลด dashboard ไม่สำเร็จ`, `หน้า /jobs ยังใช้ดูข้อมูลงานได้ตามปกติ`, `ไปที่หน้ารายการงาน`)
- E2E:
  - ล่าสุด `pnpm --filter web test:e2e` ผ่านครบ `7 passed`
- สิ่งที่ยังไม่ได้พิสูจน์:
  - commit happy path ของก้อน `workflow-rules` หลัง stage status docs ครบ
  - production deployment
  - auth/session behavior จริง
  - signed URL / S3 path จริง


  ### Job Evidence Summary (/jobs/[id])

สถานะ: เสร็จแล้ว (Verified)

รายละเอียด:
- Backend: GET /jobs/:id ส่ง technicianNotes และ _count.photos
- Frontend: แสดง read-only summary ของหลักฐานงานช่าง
- แสดง:
  - มี/ไม่มีบันทึกช่าง
  - มี/ไม่มีรูปหน้างาน (พร้อมจำนวนรูป)

สถานะข้อมูลล่าสุด:
- technicianNotes = null → แสดง "ยังไม่มีบันทึกช่าง"
- photos = 0 → แสดง "ยังไม่มีรูปหน้างาน"

การพิสูจน์:
- API smoke test: ผ่าน
- HTML content check: ผ่าน (ข้อความตรงกับข้อมูลจริง)
- ไม่มีการ hardcode หรือ fake state

ข้อจำกัด:
- checklist ยังไม่ถูกบันทึกลงระบบ (UI-only)
- ยังไม่มี validation ก่อนปิดงาน
