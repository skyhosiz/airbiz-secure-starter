# Current Project Status

อัปเดตล่าสุด: 2026-04-22

## สถานะล่าสุด
- ระบบหลักฝั่ง customer/jobs/technician เดินได้ในระดับ local runtime ตามหลักฐานก่อนหน้า
- `/dashboard` มี metrics แบบ read-only และมี section `งานที่ยังไม่ระบุช่าง` จาก `GET /jobs`
- `/jobs/[id]` มี evidence summary และ E2E สำหรับ relation หลักของหน้า detail
- technician flow มี notes, status, photo upload/view แบบ dev-only และ completion evidence summary
- policy/docs ถูก partition เป็น module ใต้ `docs/agent/` แล้ว
- มี docs reference checker ที่ `scripts/check-doc-references.ps1`
- pre-commit hook มีทั้ง source ที่ `hooks/pre-commit` และ install script ที่ `scripts/install-hooks.sh`

## ทำเสร็จแล้ว
- Dashboard read-only จาก `GET /jobs`
- Dashboard advanced metrics: `EN_ROUTE`, `COMPLETED`, `CANCELLED`
- Dashboard section `งานที่กำลังดำเนินการ` จาก `EN_ROUTE + IN_PROGRESS`
- Dashboard section `งานที่ยังไม่ระบุช่าง` จาก job ที่ไม่มี `technician`
- E2E สำหรับ dashboard metrics ที่ตรวจจากข้อมูล API จริง
- `/jobs/[id]` evidence summary แบบ read-only
- E2E สำหรับ `/jobs/[id]` evidence summary
- E2E สำหรับ `/jobs/[id]` relation หลักแบบ read-only
- technician notes/status/photo upload/photo view flows ในระดับ local/dev-only
- persistent status docs:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- agent policy partitioning เป็น domain modules
- lightweight docs reference check
- distributable pre-commit hook installer

## กำลังทำ
- Docs localization cleanup: แปลงเอกสาร Markdown ของ repo ให้ใช้ภาษาไทยเป็นหลัก โดยคง technical token, path, command, enum, framework name และ commit hash ตามเดิม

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
- งาน localization เป็น docs-only แต่ diff อาจกว้าง ต้องตรวจ reference และ mojibake scan ก่อนสรุปว่าปลอดภัย

## ขั้นถัดไปที่ปลอดภัยที่สุด
- ปิดงาน docs localization ให้ครบ: ตรวจ `git diff --check`, ตรวจ docs reference, scan mojibake และตรวจ `git status --short`
- หลังจากนั้นจึงกลับไปเลือก product task แบบ read-only ที่ verify ได้จริงโดยไม่แตะ auth/schema/backend ถ้าไม่มีอนุมัติเพิ่ม

## สถานะการพิสูจน์ล่าสุด
- ก่อนงาน localization ล่าสุด dashboard unassigned jobs section ผ่าน:
  - `pnpm --filter web exec tsc --noEmit --incremental false -p tsconfig.json`
  - `git diff --check`
  - `pnpm --filter web exec playwright test e2e/dashboard-metrics.spec.ts` ได้ `1 passed`
  - `pnpm --filter web test:e2e` ได้ `9 passed`
- งาน docs reference check ก่อนหน้าเคยผ่าน:
  - `powershell -NoProfile -ExecutionPolicy Bypass -File scripts/check-doc-references.ps1`
  - output: `Documentation references OK: checked 29 files.`
- งาน localization รอบนี้ยังต้องรัน validation ซ้ำหลังแก้ไฟล์ครบ
