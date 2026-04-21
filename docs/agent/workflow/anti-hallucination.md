# Anti-Hallucination Workflow

ใช้ไฟล์นี้เมื่อผู้ใช้ขอ “สรุปงาน”, “อัปเดต status” หรือ “เตรียม commit”
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## State Machine

ห้ามลัดขั้นตอน:

1. Grounding
   - รัน `git diff --staged`
   - ถ้าไม่มี staged diff ให้ใช้ `git diff`
   - ใช้ผลลัพธ์นี้เป็น source of truth
2. Fact-Only
   - สกัดข้อความสำหรับ `work-log.md` และ `current-status.md` จากผลลัพธ์ของขั้น Grounding เท่านั้น
   - ห้ามสรุปจาก intent หรือบทสนทนาอย่างเดียว
3. Drafting
   - แสดง draft ข้อความที่จะเขียนลงไฟล์ใน chat ก่อน
4. Human Gate
   - ถามว่า `ยืนยันให้ทับไฟล์และ commit ไหม? (พิมพ์ OK)`
   - ห้ามแก้ไฟล์จริงหรือรัน commit จนกว่าจะได้รับ `OK`

ถ้าผู้ใช้ให้ OK สำหรับงานรอบนั้นแล้ว ให้ดำเนินต่อภายใน scope ที่อนุมัติเท่านั้น
