# สถานะโครงการปัจจุบัน

อัปเดตล่าสุด: 2026-04-22

## Checkpoint ปัจจุบัน
- commit ล่าสุดก่อนงาน cleanup เอกสารนี้: `5e90613cd6a17bd522d95b798edcf180352a096e` (`Refine jobs table pattern`).
- Web UI foundation Phase 1 เสร็จแล้วสำหรับ shared app shell และ page container บน `/dashboard`, `/jobs`, และ `/customers`.
- Web UI foundation Phase 2 เสร็จแล้วสำหรับ page header hierarchy บน `/dashboard`, `/jobs`, และ `/customers`.
- Web UI foundation Phase 3 เสร็จแล้วสำหรับ shared summary cards บน `/dashboard`, `/jobs`, และ `/customers`.
- Web UI foundation Phase 4 first slice เสร็จแล้วสำหรับ `/jobs` operational table class pattern.
- Web UI foundation Phase 4 next slice เสร็จแล้วสำหรับ `/technician/jobs/[technicianId]` card/list class pattern.
- Web UI foundation Phase 4 next slice เสร็จแล้วสำหรับ `/customers` table class pattern.
- Web UI foundation Phase 5 first slice เสร็จแล้วสำหรับ `/jobs` degraded state เมื่อ `GET /jobs/form-options` ล้มแต่ `GET /jobs` สำเร็จ.
- flow หลักฝั่ง customer/jobs/technician มีหลักฐาน local runtime จากงานที่ทำเสร็จก่อนหน้า.
- ประวัติสถานะถูกแยกไว้ระหว่าง active work log และ archive files:
  - `docs/status/work-log.md`
  - `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`

## งานที่ทำเสร็จแล้ว
- Dashboard read-only จาก `GET /jobs`.
- Dashboard advanced metrics: `EN_ROUTE`, `COMPLETED`, `CANCELLED`.
- Dashboard sections สำหรับ active jobs และ unassigned jobs.
- Operational summaries สำหรับ `/jobs`, `/customers`, `/customers/[id]`, และ `/technician/jobs/[technicianId]`.
- Read-only navigation coverage สำหรับ key job/customer/technician links.
- `/jobs/[id]` evidence summary และ read-only relation coverage.
- Technician notes, status, photo upload, และ photo view flows ในรูปแบบ local/dev-only.
- Web UI foundation spec ที่ `docs/ui/web-ui-foundation.md`.
- Web UI foundation implementation ถึง Phase 4 first slice.
- Technician job card/list pattern ใช้ class-based structure เฉพาะหน้า โดยคง link และ fields เดิม.
- `/customers` table ใช้ class-based `jobs-table*` pattern ที่มีอยู่แล้ว โดยคง customer fields, service locations และ detail links เดิม.
- `/jobs` แยก `GET /jobs` เป็น primary data และ `GET /jobs/form-options` เป็น auxiliary data สำหรับฟอร์มสร้างงาน พร้อม degraded-state card เมื่อ auxiliary data ไม่พร้อม.
- Persistent status docs และ lightweight documentation reference checker.
- Distributable pre-commit hook source และ installer.

## งานที่กำลังทำ
- ยังไม่มี product/runtime implementation ที่กำลังทำอยู่.
- งานเอกสารรอบนี้: แปลข้อความอังกฤษจาก docs cleanup ล่าสุดกลับเป็นไทย โดยไม่แตะ historical archive body.

## ยังไม่ทำ
- auth / authorization / session จริง.
- signed URL ที่ production-safe.
- S3-compatible production storage path.
- production-safe photo flow.
- photo delete.
- persisted checklist.
- signature, invoice, และ payment features.
- CI/server-side enforcement สำหรับ docs checker หรือ pre-commit policy.
- production deployment verification.

## ความเสี่ยงค้าง
- photo upload/view ยังเป็น dev-only และยังไม่ production-safe.
- ระบบยังไม่มี auth/authorization จริง จึงยังไม่พร้อมสำหรับ untrusted production environment.
- checklist ยังเป็น local-only และต้องไม่สื่อว่าถูกบันทึกถาวรแล้ว.
- pre-commit enforcement ยังพึ่งการติดตั้ง local hook ต่อเครื่อง.

## ขั้นถัดไปที่ปลอดภัยที่สุด
- ทำ Web UI foundation ต่อเฉพาะก้อนเล็กที่ได้รับอนุมัติแล้วเท่านั้น.
- Phase 5 candidate ถัดไปควร audit empty/error/degraded state แยกก่อน implement และไม่ควรขยาย scope โดยไม่มีอนุมัติ.
- ห้ามแตะ backend/schema/auth/API ถ้ายังไม่ได้รับอนุมัติแยก.

## สถานะการพิสูจน์ล่าสุด
- Verification ของ Web UI foundation Phase 4 first slice จาก implementation ล่าสุดที่ทำเสร็จแล้ว:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/dashboard"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers"` returned `StatusCode 200`.
  - `git diff --check` exited with code 0.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 30 files.`
- Verification ของ docs cleanup:
  - ย้าย whole dated sections โดยไม่ตัด section ครึ่ง.
  - active `docs/status/work-log.md` เก็บ template, whole dated sections ล่าสุด 5 sections สำหรับ current UI foundation checkpoint, และ cleanup entry.
  - whole dated sections เก่าถูกเก็บไว้ใน `docs/status/archive/work-log-2026-04-20-to-2026-04-22.md`.
  - `docs/status/current-status.md` ถูกปรับให้เป็น current snapshot แบบกระชับ พร้อม link ไป active และ archived history.
  - `git diff --check` exited with code 0.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 31 files.`
- Verification ของ Web UI foundation Phase 4 technician card/list slice:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json` exited with code 0.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/technician/jobs/tech-test-001"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200`.
  - `git diff --check` exited with code 0.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 31 files.`
- Verification ของ Web UI foundation Phase 4 `/customers` table slice:
  - `git diff --check` exited with code 0.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/customers"` returned `StatusCode 200`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200`.
  - `/customers` detail links check returned `HasCustomerDetailLinks = true`.
  - `/customers` and `/jobs` HTML checks returned `HasJobsTableClass = true`.
- Verification ของ Web UI foundation Phase 5 `/jobs` degraded-state slice:
  - `git diff --check` exited with code 0.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/jobs"` returned `StatusCode 200` and `HasJobsTableClass = true`.
  - `Invoke-WebRequest -UseBasicParsing "http://localhost:3000/dashboard"` returned `StatusCode 200`.
  - `Invoke-RestMethod http://localhost:4000/jobs` succeeded and returned real job data.
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1` returned `Documentation references OK: checked 31 files.`
  - degraded path was implemented but not directly verified because this slice did not include a clean way to fail only `GET /jobs/form-options` while keeping `GET /jobs` successful.
