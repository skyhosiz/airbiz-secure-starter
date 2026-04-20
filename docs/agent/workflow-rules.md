# Workflow & Anti-Hallucination Rules
ทุกครั้งที่ได้รับคำสั่งให้ "สรุปงาน", "อัปเดต status", หรือ "เตรียม commit" ต้องปฏิบัติตาม State Machine นี้ ห้ามลัดขั้นตอน:
- **Step 1 Grounding:** บังคับรัน `git diff --staged` (หรือ `git diff` หากไม่มี staged) เพื่อดึง Source of Truth
- **Step 2 Fact-Only:** สกัดเนื้อหาที่จะอัปเดตลง `work-log.md` และ `current-status.md` จากผลลัพธ์ของ Step 1 เท่านั้น ห้ามสรุปจาก Intent หรือบทสนทนา
- **Step 3 Drafting:** แสดงร่าง (Draft) ข้อความที่จะเขียนลงไฟล์ให้ดูในแชทนี้ก่อน
- **Step 4 Human Gate:** ถามว่า "ยืนยันให้ทับไฟล์และ commit ไหม? (พิมพ์ OK)" และ **ห้าม** แก้ไขไฟล์จริงหรือรันคำสั่ง commit จนกว่าจะได้รับคำว่า OK
