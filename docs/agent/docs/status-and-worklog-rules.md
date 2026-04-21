# Status and Work-Log Rules

ใช้ไฟล์นี้สำหรับการดูแลสถานะโครงการถาวรและ work log
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## ไฟล์ที่ต้องมี

สถานะโครงการต้องถูกบันทึกไว้ในไฟล์ของ repository ไม่ใช่อยู่แค่ในบทสนทนา

- `docs/status/current-status.md`
  - snapshot ล่าสุดของโครงการ
  - สะท้อนสถานะปัจจุบันเท่านั้น
  - ไม่ใช่ append-only log
- `docs/status/work-log.md`
  - append-only log
  - บันทึกงานทุกก้อนที่จบแล้วตามลำดับเวลา
  - ห้ามใช้ docs `01` ถึง `09` แทน work log

## สิ่งที่ต้องทำหลังจบงานทุกก้อน

- อัปเดต `docs/status/current-status.md`
- append entry ใหม่ใน `docs/status/work-log.md`
- ห้าม rewrite entry เก่าใน work log ยกเว้นแก้ typo หรือ format เล็กน้อยที่ไม่เปลี่ยนข้อเท็จจริง
- ถ้างานยังไม่จบ ห้าม append ว่าเสร็จแล้ว
- ถ้ายังไม่มีหลักฐาน verify จริง ต้องระบุระดับ verification ตามจริง เช่น compile, API smoke, HTML/content smoke, E2E หรือยังไม่ได้ตรวจ

## เนื้อหาขั้นต่ำของ Current Status

`current-status.md` ต้องมีอย่างน้อย:

- สถานะล่าสุด
- งานที่ทำเสร็จแล้ว
- งานที่กำลังทำ
- งานที่ยังไม่ทำ
- ความเสี่ยงค้าง
- ขั้นถัดไปที่ปลอดภัยที่สุด
- สถานะ proof/verification ล่าสุด

## เนื้อหาขั้นต่ำของ Work-Log Entry

แต่ละ entry ใน `work-log.md` ต้องมีอย่างน้อย:

- วันที่/เวลา
- งานที่ทำ
- ไฟล์ที่แก้
- ผลลัพธ์
- หลักฐาน
- สิ่งที่ยังไม่ได้ทำ
- next step

## Archive Rule

ห้ามใช้ docs `01` ถึง `09` เป็น archive ของ work log ถ้าต้อง rotate ให้ใช้ `docs/status/archive/` และต้องคง entry เดิมโดยไม่เปลี่ยนเนื้อหา
