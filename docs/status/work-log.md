# Work Log

กติกา:
- ไฟล์นี้เป็น append-only log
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

### 2026-04-20
- งานที่ทำ:
  - เพิ่ม completion evidence summary บน technician job detail แบบ read-only
- ไฟล์ที่แก้:
  - `apps/web/app/technician/jobs/[technicianId]/[jobId]/page.tsx`
- ผลลัพธ์:
  - หน้า technician job detail แสดงว่า job นี้มีโน้ตช่างแล้วหรือยัง
  - แสดงว่ามีรูปหน้างานแล้วหรือยัง
  - ย้ำว่า checklist ยัง local-only และยังไม่ถูกบันทึกลงระบบ
- หลักฐาน:
  - คำสั่ง:
    - `Invoke-WebRequest -UseBasicParsing "$web/technician/jobs/$($technician.id)/$($job.id)"`
    - `Invoke-RestMethod "$api/jobs/technician/$($technician.id)/$($job.id)"`
  - output/log:
    - HTML/content smoke พบ `สรุปหลักฐานก่อนปิดงาน`
    - พบข้อความ `มีโน้ตช่างแล้ว` และ `มีรูปหน้างานแล้ว`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้ทำ persisted checklist
  - ไม่ได้ทำ validation/block การปิดงาน
- next step:
  - เพิ่ม visibility ฝั่ง `/jobs/[id]`

### 2026-04-20
- งานที่ทำ:
  - เพิ่ม completion evidence summary แบบ read-only บน `/jobs/[id]`
- ไฟล์ที่แก้:
  - `apps/api/src/jobs/jobs.service.ts`
  - `apps/web/app/jobs/[id]/page.tsx`
- ผลลัพธ์:
  - `GET /jobs/:id` ส่ง `technicianNotes` และ `_count.photos`
  - `/jobs/[id]` แสดงสรุปหลักฐานงานช่างจากข้อมูลจริง
- หลักฐาน:
  - คำสั่ง:
    - `Invoke-RestMethod "$api/jobs/$($job.id)"`
    - `Invoke-WebRequest -UseBasicParsing "$web/jobs/$($job.id)"`
  - output/log:
    - response มี `technicianNotes`
    - response มี `_count.photos`
    - HTML/content smoke พบ `สรุปหลักฐานงานช่าง`
  - commit:
    - `c173803 Show job completion evidence on job detail`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้เพิ่ม interaction ใหม่
  - ไม่ได้เพิ่ม E2E ในก้อนเดียวกัน
- next step:
  - เพิ่ม E2E read-only สำหรับ `/jobs/[id]`

### 2026-04-20
- งานที่ทำ:
  - เพิ่ม E2E read-only สำหรับ job detail evidence summary
- ไฟล์ที่แก้:
  - `apps/web/e2e/job-detail-evidence.spec.ts`
- ผลลัพธ์:
  - มี Playwright test ตรวจ `/jobs/[id]` evidence summary จาก preflight API จริง
- หลักฐาน:
  - คำสั่ง:
    - `pnpm --filter web exec playwright test e2e/job-detail-evidence.spec.ts`
  - output/log:
    - `1 passed`
  - commit:
    - `d50a6b8 Add job detail evidence E2E test`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้ขยายไป flow อื่น
- next step:
  - รวมเข้ากับ full E2E suite และตามเก็บ flaky tests ที่เหลือ

### 2026-04-20
- งานที่ทำ:
  - เพิ่ม photo upload แบบ dev-only / metadata-first สำหรับ technician job detail
- ไฟล์ที่แก้:
  - `.env.example`
  - `.gitignore`
  - `apps/api/src/jobs/jobs.controller.ts`
  - `apps/api/src/jobs/jobs.service.ts`
  - `apps/web/app/technician/jobs/[technicianId]/[jobId]/page.tsx`
  - `apps/web/app/technician/jobs/[technicianId]/[jobId]/TechnicianJobPhotoUploadForm.tsx`
- ผลลัพธ์:
  - technician upload รูปหน้างานได้แบบ local private folder
  - backend เก็บ metadata และหน้า detail แสดง metadata ได้
- หลักฐาน:
  - คำสั่ง:
    - `curl.exe -s -X POST -F "photo=@..." -F "photoType=BEFORE" "$api/jobs/technician/.../photos"`
    - `Invoke-RestMethod "$api/jobs/technician/$($technician.id)/$($job.id)"`
  - output/log:
    - response upload คืน `id`, `objectKey`, `photoType`, `createdAt`
    - detail API อ่าน `photos` กลับมาเจอ item ที่เพิ่ง upload
  - commit:
    - `6e18038 Add dev-only technician job photo upload`
- สิ่งที่ยังไม่ได้ทำ:
  - signed URL
  - S3
  - delete
  - production-safe EXIF handling
- next step:
  - เพิ่ม protected photo view route

### 2026-04-20
- งานที่ทำ:
  - เพิ่ม protected photo view route แบบ dev-only และแสดงรูปจริงบน technician job detail
- ไฟล์ที่แก้:
  - `apps/api/src/jobs/jobs.controller.ts`
  - `apps/api/src/jobs/jobs.service.ts`
  - `apps/web/app/technician/jobs/[technicianId]/[jobId]/page.tsx`
- ผลลัพธ์:
  - มี `GET /jobs/technician/:technicianId/:jobId/photos/:photoId/file`
  - หน้า job detail ใช้ route นี้แสดงรูปจริงได้
- หลักฐาน:
  - คำสั่ง:
    - `Invoke-WebRequest -UseBasicParsing "$api/jobs/technician/.../photos/.../file"`
  - output/log:
    - ได้ `StatusCode 200`
    - ได้ `Content-Type image/png`
    - หน้า HTML มี `src` ของ protected file route
- สิ่งที่ยังไม่ได้ทำ:
  - signed URL
  - S3
  - production hardening
- next step:
  - เพิ่ม E2E photo view

### 2026-04-20
- งานที่ทำ:
  - เพิ่มและ stabilize E2E ของ technician flows
- ไฟล์ที่แก้:
  - `apps/web/e2e/technician-photo-upload.spec.ts`
  - `apps/web/e2e/technician-photo-view.spec.ts`
  - `apps/web/e2e/technician-notes.spec.ts`
  - `apps/web/e2e/technician-status.spec.ts`
- ผลลัพธ์:
  - E2E ของ notes/status/photo upload/photo view ใช้งานได้
  - notes test ถูกทำให้เสถียรด้วยการ reset notes ผ่าน API ก่อนเปิดหน้า
- หลักฐาน:
  - คำสั่ง:
    - `pnpm --filter web exec playwright test e2e/technician-notes.spec.ts`
    - `pnpm --filter web test:e2e`
  - output/log:
    - `1 passed`
    - `7 passed`
  - commit:
    - `024adf0 Stabilize technician notes and status E2E tests`
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้ต่อ CI/CD
- next step:
  - maintain test data isolation ถ้าจะเพิ่ม suite ใหญ่ขึ้น

### 2026-04-20
- งานที่ทำ:
  - เพิ่มระบบบันทึกสถานะงานถาวรของโปรเจกต์ใน repo
  - สร้าง snapshot status และ append-only work log
  - เพิ่ม rule ใน `AGENTS.md` ให้ต้องอัปเดต 2 ไฟล์นี้หลังจบทุกก้อนงาน
- ไฟล์ที่แก้:
  - `AGENTS.md`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - โปรเจกต์มีจุดอ้างอิงสถานะล่าสุดถาวรใน repo
  - มี work log สำหรับส่งต่องานโดยไม่พึ่งบทสนทนาอย่างเดียว
  - มีกติกาบังคับใน agent workflow แล้วว่าต้องอัปเดต status docs ทุกก้อน
- หลักฐาน:
  - ไฟล์:
    - `AGENTS.md`
    - `docs/status/current-status.md`
    - `docs/status/work-log.md`
  - คำสั่ง:
    - `Select-String -Path AGENTS.md -Pattern "Persistent status docs"`
    - `Get-Content -Raw "docs/status/current-status.md"`
    - `Get-Content -Raw "docs/status/work-log.md"`
    - `git diff --check`
  - output/log:
    - พบ section `Persistent status docs` ใน `AGENTS.md`
    - `current-status.md` มีหัวข้อ snapshot ครบ
    - `work-log.md` มี template และ log entries
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้เพิ่ม automation หรือ pre-commit checklist
  - ยังไม่ได้บังคับผ่าน hook จริงก่อน commit
- next step:
  - ทำก้อน pre-commit checklist แยก เพื่อบังคับ update status docs, block ไฟล์นอก scope และตรวจ whitespace

### 2026-04-20
- งานที่ทำ:
  - Add distributed pre-commit hook with install script
- ไฟล์ที่แก้:
  - `hooks/pre-commit`
  - `scripts/install-hooks.sh`
- ผลลัพธ์:
  - repo มี pre-commit hook แบบ version-controlled สำหรับแจกจ่ายให้ทุกเครื่อง
  - มี manual install script ที่ copy hook ไป `.git/hooks/pre-commit` และตั้ง execute bit
  - behavior ของ hook เดิมถูกคงไว้เหมือนเดิม
- หลักฐาน:
  - ไฟล์:
    - `hooks/pre-commit`
    - `scripts/install-hooks.sh`
    - `.git/hooks/pre-commit`
  - คำสั่ง:
    - `& "C:\Program Files\Git\bin\bash.exe" ./scripts/install-hooks.sh`
    - `Get-Content -Raw ".git/hooks/pre-commit"`
    - `git commit -m "hook install smoke"`
  - output/log:
    - install script ตอบ `Installed pre-commit hook to .../.git/hooks/pre-commit`
    - local hook มี content ตรงกับ repo source
    - commit ถูก block จริงด้วยข้อความ `ต้อง stage docs/status/work-log.md ทุกครั้งก่อน commit`
- สิ่งที่ยังไม่ได้ทำ:
  - CI enforcement
  - auto-install hook หลัง clone
- next step:
  - อัปเดตขั้นตอนใช้งานในทีมให้ทุกเครื่องติดตั้ง hook ด้วย `scripts/install-hooks.sh`

### 2026-04-20
- งานที่ทำ:
  - Add workflow anti-hallucination rules
- ไฟล์ที่แก้:
  - `AGENTS.md`
  - `docs/agent/workflow-rules.md`
- ผลลัพธ์:
  - repo มีเอกสาร `docs/agent/workflow-rules.md`
  - `AGENTS.md` บังคับใช้ human-in-the-loop validation สำหรับงานสรุปสถานะและการ commit
- หลักฐาน:
  - ไฟล์:
    - `AGENTS.md`
    - `docs/agent/workflow-rules.md`
  - คำสั่ง:
    - `git diff --staged`
    - `git status --short`
  - output/log:
    - staged diff แสดงการเพิ่ม rule ใหม่ใน `AGENTS.md`
    - staged diff แสดงไฟล์ใหม่ `docs/agent/workflow-rules.md`
    - `git status --short` แสดง `M  AGENTS.md` และ `A  docs/agent/workflow-rules.md`
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้ commit happy path ของก้อนนี้
  - ยังไม่ได้ยกระดับเป็น CI enforcement
- next step:
  - stage status docs ให้ครบ แล้ว commit ก้อนนี้ให้ผ่าน pre-commit policy

  ## [Job Evidence Summary Verification] - 2026-04-20 16:29

Scope:
- Verify /jobs/[id] evidence summary (notes + photos)

What was verified:
- GET /jobs/:id returns:
  - technicianNotes
  - _count.photos
- Frontend renders:
  - "สรุปหลักฐานงานช่าง"
  - "ยังไม่มีบันทึกช่าง" เมื่อ notes เป็น null
  - "ยังไม่มีรูปหน้างาน" เมื่อ photos = 0

Evidence:
- PowerShell API response:
  - technicianNotes = null
  - _count.photos = 0
- Web response:
  - StatusCode = 200
  - Content checks = True ทั้งหมด

Result:
- UI ตรงกับ API จริง 100%
- ไม่มี fake state หรือ mismatch

Notes:
- Feature นี้เสร็จแล้วใน scope ปัจจุบัน
- ยังไม่มี persisted checklist และ validation (ตั้งใจเว้นไว้)

### 2026-04-21 19:27
- งานที่ทำ:
  - เปลี่ยน `/dashboard` จาก hardcode เป็น read-only dashboard จาก `GET /jobs`
- ไฟล์ที่แก้:
  - `apps/web/app/dashboard/page.tsx`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - แสดง metric: งานทั้งหมด, SCHEDULED, IN_PROGRESS, ยังไม่ระบุช่าง
  - แสดงรายการงาน 5 รายการแบบ read-only
  - มี empty state
  - มี error state ในโค้ด แต่ยังไม่ได้พิสูจน์ runtime ในรอบนี้
- หลักฐาน:
  - คำสั่ง:
    - `Invoke-RestMethod "$api/jobs"`
    - `Invoke-WebRequest -UseBasicParsing "$web/dashboard"`
  - output/log:
    - API metrics: `total = 12`, `scheduled = 7`, `inProgress = 2`, `unassigned = 0`
    - dashboard ตอบ `StatusCode 200`
    - HTML/content smoke พบ `Dashboard`, `งานทั้งหมด`, `SCHEDULED`, `IN_PROGRESS`, `ยังไม่ระบุช่าง`, `รายการงาน`, `แสดงตัวอย่าง 5 งานจากระบบ`
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้พิสูจน์ error state ตอน API fail
  - ไม่มี aggregation ขั้นสูง
  - ไม่มี auth
- next step:
  - พิสูจน์ error state ของ `/dashboard` ตอน API fail แล้วค่อย `git diff --check`, stage และ commit

### 2026-04-21 19:39
- งานที่ทำ:
  - พิสูจน์ degraded/error state ของ `/dashboard` ตอน API ปิด
- ไฟล์ที่แก้:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - ตอน API ปิด หน้า `/dashboard` ยังตอบ `200`
  - render error state ได้จริงและยังมี fallback link ไป `/jobs`
- หลักฐาน:
  - คำสั่ง:
    - `Invoke-WebRequest -UseBasicParsing "$web/dashboard"`
  - output/log:
    - `statusCode : 200`
    - `hasErrorTitle : True`
    - `hasFallbackText : True`
    - `hasJobsLink : True`
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้ตรวจ `git diff --check`
  - ยังไม่ได้ stage และ commit
- next step:
  - รัน `git diff --check`, ตรวจ `git status`, แล้ว stage/commit ก้อน dashboard
### 2026-04-21
- งานที่ทำ:
  - เพิ่ม README onboarding สำหรับ workflow และ pre-commit hook
- ไฟล์ที่แก้:
  - `README.md`
- ผลลัพธ์:
  - README อธิบายวิธีติดตั้ง pre-commit hook ด้วย `scripts/install-hooks.sh`
  - README อธิบายว่า hook บังคับ stage `docs/status/current-status.md` และ `docs/status/work-log.md`
  - README ระบุว่า hook block `test-results/`, `*.tsbuildinfo`, และ whitespace error
  - README อธิบาย workflow ต่อ 1 ก้อน: ทำงาน, verify, update status docs, stage, ตรวจ status, commit
- หลักฐาน:
  - ไฟล์:
    - `README.md`
  - คำสั่ง:
    - `git diff -- README.md`
    - `git status --short`
  - output/log:
    - `git diff -- README.md` แสดง section `Workflow และ Pre-commit Hook`
    - `git diff -- README.md` แสดง section `Workflow การทำงานต่อ 1 ก้อน`
    - `git status --short` แสดง `M README.md`
    - `git status --short` แสดง untracked `apps/api/tsconfig.tsbuildinfo` ซึ่งต้องไม่ commit
- สิ่งที่ยังไม่ได้ทำ:
  - ยังไม่ได้ commit ก้อนนี้
  - ยังไม่ได้เพิ่ม CI/server-side enforcement
- next step:
  - อัปเดต status docs, ตรวจ `git diff --check`, stage เฉพาะ README และ status docs, และห้าม stage `apps/api/tsconfig.tsbuildinfo`

### 2026-04-22
- งานที่ทำ:
  - เพิ่ม advanced operational metrics บน `/dashboard` แบบ read-only
  - เพิ่ม section `งานที่กำลังดำเนินการ` โดยนับเฉพาะ `EN_ROUTE` และ `IN_PROGRESS`
- ไฟล์ที่แก้:
  - `apps/web/app/dashboard/page.tsx`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - dashboard แสดง metric เพิ่มสำหรับ `EN_ROUTE`, `COMPLETED`, `CANCELLED`
  - dashboard แสดงงานที่กำลังดำเนินการจาก `EN_ROUTE + IN_PROGRESS`
  - ไม่เพิ่ม overdue, SLA, date math, sorting logic, endpoint, schema, auth, dependency หรือ CSS class ใหม่
- หลักฐาน:
  - คำสั่ง:
    - `git diff --check`
    - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
    - `Invoke-RestMethod "http://localhost:4000/jobs"`
    - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/dashboard"`
  - output/log:
    - `GET /jobs` ได้ `total = 12`, `EN_ROUTE = 3`, `IN_PROGRESS = 2`, `COMPLETED = 0`, `CANCELLED = 0`, `active = 5`
    - `/dashboard` ได้ `StatusCode 200`
    - content smoke ได้ `hasEnRoute = true`, `hasCompleted = true`, `hasCancelled = true`, `hasActiveSection = true`, `hasDefinition = true`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้แตะ backend/schema/auth/styles/dependency
  - ไม่ได้เพิ่ม overdue/SLA/reporting logic
  - ยังไม่ได้เพิ่ม E2E เฉพาะ dashboard advanced metrics
- next step:
  - stage `apps/web/app/dashboard/page.tsx`, `docs/status/current-status.md`, `docs/status/work-log.md` แล้ว commit ผ่าน pre-commit hook

### 2026-04-22
- งานที่ทำ:
  - เพิ่ม Playwright E2E read-only สำหรับ dashboard advanced metrics
- ไฟล์ที่แก้:
  - `apps/web/e2e/dashboard-metrics.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - E2E ตรวจ `/dashboard` ผ่านข้อมูลจริงจาก `GET /jobs`
  - ตรวจ metric `EN_ROUTE`, `COMPLETED`, `CANCELLED` ตาม count จริงจาก API
  - ตรวจ section `งานที่กำลังดำเนินการ`
  - ตรวจนิยาม section ว่าใช้ `EN_ROUTE` + `IN_PROGRESS`
- หลักฐาน:
  - คำสั่ง:
    - `pnpm --filter web test:e2e`
    - `git status --short`
    - `git diff --no-index -- /dev/null apps/web/e2e/dashboard-metrics.spec.ts`
  - output/log:
    - full E2E รอบแรก `8 passed`
    - full E2E รอบสอง `8 passed`
    - `git status --short` แสดง `?? apps/web/e2e/dashboard-metrics.spec.ts`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้แตะ feature code/backend/schema/auth/styles/dependency/config
  - ยังไม่ได้เพิ่ม CI/server-side enforcement
- next step:
  - update status docs, stage `apps/web/e2e/dashboard-metrics.spec.ts` และ status docs, แล้ว commit ผ่าน pre-commit hook

### 2026-04-22
- งานที่ทำ:
  - บันทึก Lesson Learned ของความพยายามเพิ่ม E2E สำหรับ `/dashboard` error state
  - ยืนยันข้อจำกัดว่า Playwright `page.route()` ไม่ครอบ server-side fetch ของ SSR ใน architecture ปัจจุบัน
- ไฟล์ที่แก้:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - ระบุชัดว่า E2E error-state attempt ถูก block เพราะ `interceptedJobsRequest = false`
  - ระบุชัดว่าเป็น verify setup limitation ไม่ใช่ app fail
  - ไม่ commit failing test
  - cleanup failing E2E file และ test-results แล้ว
- หลักฐาน:
  - คำสั่ง:
    - `pnpm --filter web exec playwright test e2e/dashboard-error-state.spec.ts`
    - `Remove-Item "apps/web/e2e/dashboard-error-state.spec.ts"`
    - `Remove-Item -Recurse -Force "apps/web/test-results"`
    - `git restore "apps/web/test-results/.last-run.json"`
    - `git status --short`
  - output/log:
    - test fail ที่ `Playwright route must intercept GET /jobs; if this fails, SSR fetch is not covered by this mock`
    - `Received: false` สำหรับ `interceptedJobsRequest`
    - หลัง cleanup และ restore แล้ว `git status --short` กลับมา clean ก่อนอัปเดต docs
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้เพิ่ม E2E error-state test สำหรับ `/dashboard`
  - ไม่ได้แตะ feature code/backend/schema/auth/styles/config/dependency
  - ยังไม่ได้ออกแบบ SSR error-state automated test strategy ใหม่
- next step:
  - เลือกงาน read-only ที่ verify ได้จริงโดยไม่ต้อง mock SSR fetch หรือทำ proposal แยกสำหรับ SSR error-state test strategy

### 2026-04-22
- งานที่ทำ:
  - เพิ่ม Playwright E2E read-only สำหรับ `/jobs/[id]` เพื่อ verify relation หลักจากข้อมูลจริง
  - แยก responsibility ชัดเจนจาก `job-detail-evidence.spec.ts`
- ไฟล์ที่แก้:
  - `apps/web/e2e/job-detail-readonly.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - `job-detail-readonly.spec.ts` ตรวจ `status`, `serviceType`, `customer.fullName`, `serviceLocation.label`, และ `technician.fullName` เมื่อมี technician
  - test ใช้ preflight จาก `GET /jobs` และดึง detail จริงจาก `GET /jobs/:id`
  - test ยืนยันว่า evidence summary ยังอยู่บนหน้า detail
  - `job-detail-evidence.spec.ts` ยังรับผิดชอบการตรวจ section `สรุปหลักฐานงานช่าง` โดยตรง
- หลักฐาน:
  - คำสั่ง:
    - `pnpm --filter web exec playwright test e2e/job-detail-readonly.spec.ts`
    - `pnpm --filter web test:e2e`
  - output/log:
    - E2E เฉพาะไฟล์ใหม่ผ่าน `1 passed`
    - full E2E suite ผ่าน `9 passed`
- สิ่งที่ยังไม่ได้ทำ:
  - ไม่ได้แตะ backend/schema/auth/session/styles/config/dependency
  - ไม่ได้ mock SSR fetch
  - ไม่ได้ mutate data
- next step:
  - commit ก้อน E2E read-only job detail relation หลัง stage spec file และ status docs ครบ

### 2026-04-22
- งานที่ทำ:
  - Partitioned agent policy documentation into domain-specific modules.
  - Rewrote `AGENTS.md` as the canonical routing map.
  - Converted legacy flat `docs/agent/*.md` files into compatibility pointers.
- ไฟล์ที่แก้:
  - `AGENTS.md`
  - `docs/agent/core.md`
  - `docs/agent/workflow/task-execution.md`
  - `docs/agent/workflow/anti-hallucination.md`
  - `docs/agent/docs/status-and-worklog-rules.md`
  - `docs/agent/repo/commit-and-diff-rules.md`
  - `docs/agent/testing/verification-rules.md`
  - `docs/agent/testing/e2e-rules.md`
  - `docs/agent/testing/release-gates.md`
  - `docs/agent/ui/frontend-ssr-and-state.md`
  - `docs/agent/ui/forms-mobile-upload.md`
  - `docs/agent/architecture/data-security-boundaries.md`
  - `docs/agent/architecture/operations-and-governance.md`
  - `docs/agent/frontend-ui-rules.md`
  - `docs/agent/testing-and-verification-rules.md`
  - `docs/agent/release-gates-and-approval-rules.md`
  - `docs/agent/workflow-rules.md`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - Policy rules are routed by domain instead of concentrated in one large `AGENTS.md`.
  - `AGENTS.md` now keeps universal rules, routing, and minimal execution expectations.
  - Governance docs `docs/01-09` remain canonical references and were not rewritten.
  - No production/test runtime code was changed.
- หลักฐาน:
  - Source audit included `AGENTS.md`, `README.md`, `docs/agent/*.md`, `docs/status/*.md`, and `docs/01-09`.
  - Source-to-destination mapping was completed before migration.
  - Validation commands were run after migration before commit preparation.
- สิ่งที่ยังไม่ได้ทำ:
  - Did not rotate old work-log entries into `docs/status/archive/`.
  - Did not add CI/server-side enforcement for policy docs.
- next step:
  - If needed, do work-log archival as a separate docs-only task.

### 2026-04-22
- งานที่ทำ:
  - Added a lightweight documentation reference checker to detect path/link drift after agent policy partitioning.
- ไฟล์ที่แก้:
  - `scripts/check-doc-references.ps1`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - The checker scans `AGENTS.md` and `docs/agent/**/*.md`.
  - It validates local Markdown links and references to `AGENTS.md` / `docs/**/*.md`.
  - It reports broken documentation references with source file and line number.
  - No production/test runtime code was changed.
- หลักฐาน:
  - Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1`
  - Output: `Documentation references OK: checked 17 files.`
- สิ่งที่ยังไม่ได้ทำ:
  - Did not add CI/server-side enforcement for the checker.
  - Did not include work-log archival in this task.
- next step:
  - Consider wiring the checker into a separate CI or pre-commit enhancement task if stricter enforcement is needed.

### 2026-04-22
- งานที่ทำ:
  - Expanded lightweight documentation reference checker coverage.
- ไฟล์ที่แก้:
  - `scripts/check-doc-references.ps1`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- ผลลัพธ์:
  - The checker now scans `AGENTS.md`, `README.md`, and all `docs/**/*.md`.
  - It still validates local Markdown links and references to `AGENTS.md` / `docs/**/*.md`.
  - No production/test runtime code was changed.
- หลักฐาน:
  - Command: `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1`
  - Output: `Documentation references OK: checked 29 files.`
- สิ่งที่ยังไม่ได้ทำ:
  - Did not add CI/server-side enforcement for the checker.
  - Did not change pre-commit hook behavior.
- next step:
  - Consider a separate task to wire this checker into local pre-commit or CI if enforcement is needed.

### 2026-04-22
- เธเธฒเธเธ—เธตเนเธ—เธณ:
  - Added a read-only dashboard section for jobs without an assigned technician.
  - Extended dashboard metrics E2E coverage for the new section.
- เนเธเธฅเนเธ—เธตเนเนเธเน:
  - `apps/web/app/dashboard/page.tsx`
  - `apps/web/e2e/dashboard-metrics.spec.ts`
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- เธเธฅเธฅเธฑเธเธเน:
  - `/dashboard` now shows `งานที่ยังไม่ระบุช่าง`.
  - The section is derived only from `GET /jobs` jobs where `technician` is missing.
  - The dashboard metrics E2E test now verifies the section against real API data.
  - No backend, schema, auth, styles, dependency, config, endpoint, sorting, date math, overdue, or SLA logic was changed.
- เธซเธฅเธฑเธเธเธฒเธ:
  - เธเธณเธชเธฑเนเธ:
    - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
    - `git diff --check`
    - `pnpm --filter web exec playwright test e2e/dashboard-metrics.spec.ts`
    - `pnpm --filter web test:e2e`
  - output/log:
    - TypeScript compile exited with code 0
    - `git diff --check` exited with code 0
    - dashboard metrics spec passed: `1 passed`
    - full E2E suite passed: `9 passed`
- เธชเธดเนเธเธ—เธตเนเธขเธฑเธเนเธกเนเนเธ”เนเธ—เธณ:
  - Did not add assignment mutation behavior.
  - Did not add backend filtering or a new endpoint.
  - Did not add overdue, SLA, sorting, or date math logic.
- next step:
  - Keep the next product task read-only unless assignment workflow requirements are explicitly approved.
