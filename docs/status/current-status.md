# Current Project Status

อัปเดตล่าสุด: 2026-04-20

## สถานะล่าสุด
- ระบบหลักฝั่ง customer/jobs/technician เดินได้ในระดับ local runtime
- technician flow มี detail, notes, status update, checklist UI aid, photo upload/view แบบ dev-only และ completion evidence summary
- `/jobs/[id]` แสดง completion evidence summary แบบ read-only ได้
- E2E ล่าสุดผ่านครบ 7 tests ตามหลักฐานจาก `pnpm --filter web test:e2e`

## ทำเสร็จแล้ว
- persistent project status docs:
  - `docs/status/current-status.md`
  - `docs/status/work-log.md`
- AGENTS rule บังคับให้อัปเดต status docs หลังจบทุกก้อนงาน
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

## ขั้นถัดไปที่ปลอดภัยที่สุด
- ตั้ง pre-commit checklist แยกอีกก้อนเพื่อบังคับ update `work-log.md`, `current-status.md`, block ไฟล์นอก scope และตรวจ whitespace
- ถ้าจะต่อเรื่องรูป: ทำ proposal/approval pack สำหรับ production photo storage, signed URL, security policy, EXIF handling, rollback/degraded mode
- ถ้าจะต่อ feature หลัก: เริ่มก้อนที่ไม่แตะ auth ก่อน เช่น completion/dispatcher visibility เพิ่มเติม หรือ operational dashboard แบบ read-only

## สถานะการพิสูจน์ล่าสุด
- Compile:
  - web TypeScript ผ่านในก้อนล่าสุดที่ตรวจ
- API smoke:
  - notes/status/photo upload/photo view และ `/jobs/[id]` evidence fields ถูกพิสูจน์จาก PowerShell smoke ใน thread
- HTML/content smoke:
  - technician detail และ `/jobs/[id]` evidence summary ถูกพิสูจน์แล้ว
- E2E:
  - ล่าสุด `pnpm --filter web test:e2e` ผ่านครบ `7 passed`
- สิ่งที่ยังไม่ได้พิสูจน์:
  - production deployment
  - auth/session behavior จริง
  - signed URL / S3 path จริง

<!-- hook smoke current-status only -->
