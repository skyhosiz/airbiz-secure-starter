# Current Project Status

อัปเดตล่าสุด: 2026-04-22

## สถานะล่าสุด
- ระบบหลักฝั่ง customer/jobs/technician เดินได้ในระดับ local runtime ตามหลักฐานก่อนหน้า
- `docs/status/work-log.md` ถูก mark เป็น UTF-8 with BOM เพื่อให้ Windows tooling อ่านข้อความไทยล่าสุดได้ถูกต้อง
- `/dashboard` มี metrics แบบ read-only และมี section `งานที่ยังไม่ระบุช่าง` จาก `GET /jobs`
- `/customers` มี operational summary แบบ read-only จาก `GET /customers`
- `/jobs` มี operational summary แบบ read-only จาก `GET /jobs`
- `/jobs` มี link จากชื่อลูกค้าในรายการงานไปยัง `/customers/[customerId]`
- `/customers/[id]` มี operational summary แบบ read-only จาก `GET /customers/:id`
- `/customers/[id]` มี link จากรายการงานของลูกค้าไปยัง `/jobs/[jobId]` พร้อม E2E coverage
- `/jobs/[id]` มี evidence summary และ E2E สำหรับ relation หลักของหน้า detail
- technician flow มี jobs summary, notes, status, photo upload/view แบบ dev-only และ completion evidence summary
- policy/docs ถูก partition เป็น module ใต้ `docs/agent/` แล้ว
- มี docs reference checker ที่ `scripts/check-doc-references.ps1`
- pre-commit hook มีทั้ง source ที่ `hooks/pre-commit` และ install script ที่ `scripts/install-hooks.sh`

## ทำเสร็จแล้ว
- Dashboard read-only จาก `GET /jobs`
- Dashboard advanced metrics: `EN_ROUTE`, `COMPLETED`, `CANCELLED`
- Dashboard section `งานที่กำลังดำเนินการ` จาก `EN_ROUTE + IN_PROGRESS`
- Dashboard section `งานที่ยังไม่ระบุช่าง` จาก job ที่ไม่มี `technician`
- E2E สำหรับ dashboard metrics ที่ตรวจจากข้อมูล API จริง
- `/customers` operational summary:
  - `ลูกค้าทั้งหมด`
  - `ที่อยู่บริการทั้งหมด`
  - `ลูกค้ายังไม่มีที่อยู่บริการ`
- E2E สำหรับ `/customers` operational summary ที่ตรวจจากข้อมูล API จริง
- `/jobs` operational summary:
  - `งานทั้งหมด`
  - `SCHEDULED`
  - `EN_ROUTE`
  - `IN_PROGRESS`
  - `COMPLETED`
  - `CANCELLED`
  - `ยังไม่ระบุช่าง`
- E2E สำหรับ `/jobs` operational summary ที่ตรวจจากข้อมูล API จริง
- `/jobs` customer link ไปหน้า `/customers/[customerId]`
- `/customers/[id]` operational summary:
  - `ที่อยู่บริการ`
  - `เครื่องแอร์`
  - `งานทั้งหมด`
  - `งานที่กำลังดำเนินการ`
  - `งานยังไม่ระบุช่าง`
- `/customers/[id]` job table link ไปหน้า `/jobs/[jobId]`
- E2E สำหรับ `/customers/[id]` job table link ไปหน้า `/jobs/[jobId]`
- E2E สำหรับ `/customers/[id]` operational summary ที่ตรวจจากข้อมูล API จริง
- `/jobs/[id]` evidence summary แบบ read-only
- E2E สำหรับ `/jobs/[id]` evidence summary
- E2E สำหรับ `/jobs/[id]` relation หลักแบบ read-only
- technician jobs operational summary จาก `GET /jobs/technician/:technicianId`
- E2E สำหรับ technician jobs operational summary ที่ตรวจจากข้อมูล API จริง
- technician notes/status/photo upload/photo view flows ในระดับ local/dev-only
- persistent status docs:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- agent policy partitioning เป็น domain modules
- lightweight docs reference check
- distributable pre-commit hook installer

## กำลังทำ
- ยังไม่มีงานค้างใน snapshot นี้

## ยังไม่ทำ
- auth / authorization / session จริง
- signed URL จริงสำหรับรูป
- S3-compatible storage production path
- production-safe photo flow
- photo delete
- persisted checklist
- signature / invoice / payment
- CI/server-side enforcement สำหรับ docs checker หรือ pre-commit policy
- production deployment verification

## ความเสี่ยงค้าง
- photo upload/view ยังเป็น dev-only และไม่ production-safe
- ยังไม่มี auth/authorization จริง จึงยังไม่พร้อมเปิดใช้นอก local trusted environment
- checklist ยังเป็น local-only และต้องไม่สื่อว่าถูกบันทึกลงระบบแล้ว
- pre-commit enforcement ยังพึ่ง manual install ต่อเครื่อง

## ขั้นถัดไปที่ปลอดภัยที่สุด
- เพิ่ม read-only visibility หรือ coverage จุดอื่นที่ยังใช้ endpoint ปัจจุบันได้ โดยยังไม่แตะ auth/schema/backend ถ้าไม่มีอนุมัติเพิ่ม

## สถานะการพิสูจน์ล่าสุด
- `/jobs` customer detail link ผ่านในระดับ compile และ HTML/content smoke:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/jobs"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"`
  - output: selected `jobId = cmo4wgljr0001k5mst49bzdbl`
  - output: selected `customerId = cmo1mp00u0000k5g8kiiu2iz8`
  - output: `/jobs` ได้ `StatusCode 200`
  - content smoke พบ `/customers/cmo1mp00u0000k5g8kiiu2iz8` และ `fluke`
- `/customers/[id]` job detail link มี E2E read-only coverage แล้ว:
  - `pnpm --filter web exec playwright test e2e/customer-detail-job-link.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `14 passed`
  - test preflight ผ่าน `GET /customers`, `GET /customers/:id`, และ `GET /jobs/:jobId`
  - test คลิก link จาก `/customers/:id` ไป `/jobs/:jobId`
  - ไม่ mock SSR fetch และไม่ mutate data
- `/customers/[id]` job detail link ผ่านในระดับ compile และ HTML/content smoke:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/customers"`
  - `Invoke-RestMethod "http://localhost:4000/customers/$($customer.id)"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers/$($customer.id)"`
  - output: selected `customerId = cmo1mp00u0000k5g8kiiu2iz8`
  - output: selected `jobId = cmo4wgljr0001k5mst49bzdbl`
  - output: customer detail page ได้ `StatusCode 200`
  - content smoke พบ `/jobs/cmo4wgljr0001k5mst49bzdbl` และ `cleaning`
- `/customers` operational summary ผ่านในระดับ compile, HTML/content smoke และ E2E:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/customers"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers"`
  - `pnpm --filter web exec playwright test e2e/customers-summary.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `13 passed`
  - output: `/customers` ได้ `StatusCode 200`
  - output: `GET /customers` ได้ `customers = 5`, `serviceLocations = 3`, `customersWithoutServiceLocation = 3`
  - content smoke พบ `ลูกค้าทั้งหมด`, `ที่อยู่บริการทั้งหมด`, `ลูกค้ายังไม่มีที่อยู่บริการ`
- `/customers/[id]` operational summary ผ่านในระดับ compile, HTML/content smoke และ E2E:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/customers"`
  - `Invoke-RestMethod "http://localhost:4000/customers/$($customer.id)"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers/$($customer.id)"`
  - `pnpm --filter web exec playwright test e2e/customer-detail-summary.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `12 passed`
  - output: selected `customerId = cmo1mp00u0000k5g8kiiu2iz8`
  - output: customer detail page ได้ `StatusCode 200`
  - output: detail API ได้ `locations = 2`, `units = 3`, `jobs = 6`, `activeJobs = 1`, `unassignedJobs = 0`
  - content smoke พบ `ที่อยู่บริการ`, `เครื่องแอร์`, `งานทั้งหมด`, `งานที่กำลังดำเนินการ`, `งานยังไม่ระบุช่าง`
- technician jobs operational summary ผ่านในระดับ compile, HTML/content smoke และ E2E:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/jobs/form-options"`
  - `Invoke-RestMethod "http://localhost:4000/jobs/technician/$($technician.id)"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/technician/jobs/$($technician.id)"`
  - `pnpm --filter web exec playwright test e2e/technician-jobs-summary.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `11 passed`
  - output: selected `technicianId = tech-test-001`
  - output: technician page ได้ `StatusCode 200`
  - output: `GET /jobs/technician/tech-test-001` ได้ `total = 12`, `SCHEDULED = 7`, `EN_ROUTE = 3`, `IN_PROGRESS = 2`, `COMPLETED = 0`, `CANCELLED = 0`
  - content smoke พบ `งานทั้งหมด`, `SCHEDULED`, `EN_ROUTE`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`
- `/jobs` operational summary ผ่านในระดับ compile, HTML/content smoke และ E2E:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `Invoke-RestMethod "http://localhost:4000/jobs"`
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"`
  - `pnpm --filter web exec playwright test e2e/jobs-summary.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `10 passed`
  - output: `/jobs` ได้ `StatusCode 200`
  - output: `GET /jobs` ได้ `total = 12`, `SCHEDULED = 7`, `EN_ROUTE = 2`, `IN_PROGRESS = 3`, `COMPLETED = 0`, `CANCELLED = 0`, `unassigned = 0`
  - content smoke พบ `งานทั้งหมด`, `SCHEDULED`, `EN_ROUTE`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`, `ยังไม่ระบุช่าง`
- ก่อนหน้านี้ dashboard unassigned jobs section ผ่าน:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `pnpm --filter web exec playwright test e2e/dashboard-metrics.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `9 passed`
- งาน docs reference check ก่อนหน้าเคยผ่าน:
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1`
  - output: `Documentation references OK: checked 29 files.`
- งาน localization docs commit แล้วก่อนหน้านี้
