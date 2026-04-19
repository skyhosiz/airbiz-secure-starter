# Release Gates and Approval Rules

## เป้าหมาย
เอกสารนี้เป็นกฎเฉพาะทางสำหรับการสรุป PASS/FAIL, การกำหนดเกณฑ์ตรวจรับตามชนิดของการเปลี่ยนแปลง และการตัดสินใจว่าตอนไหนต้องหยุดเพื่อขออนุมัติใหม่

ห้ามพูดว่า “ผ่านแล้ว” แบบกว้างเกินหลักฐาน  
ห้ามขยาย scope โดยอ้างว่า “แค่นิดเดียว” ถ้างานเริ่มชนเขตเสี่ยง

---

## Evidence checklist before saying PASS

ก่อนพูดว่า “ผ่านแล้ว” ต้องมีหลักฐานให้ครบตามความเหมาะสมของก้อนนั้น

### สำหรับ backend patch
อย่างน้อยต้องมี:
- diff ที่ชัด
- compile หรือ type check ถ้าเกี่ยวข้อง
- API response จริง หรือ command output จริง

### สำหรับ frontend patch
อย่างน้อยต้องมี:
- route เปิดได้
- content ที่ต้องมีอยู่จริงใน HTML หรือจากภาพหน้าเว็บ
- ถ้ามี interaction สำคัญ ต้องมีหลักฐานว่า interaction นั้นผ่านจริง หรือระบุชัดว่ายังไม่ได้ตรวจ interaction จริง

### สำหรับ end-to-end flow
อย่างน้อยต้องมี:
- input จริง
- response จริง
- หน้าเว็บหรือ list/update ที่สะท้อนผลจริง

ถ้าไม่ครบ ให้ใช้คำว่า:
- “ผ่านในระดับ compile”
- “ผ่านในระดับ API smoke test”
- “ผ่านในระดับ HTML/content smoke test”
- “ยังไม่ได้ยืนยัน browser interaction จริง”

ห้ามรวมทุกอย่างเป็นคำว่า “ผ่าน” แบบกว้างเกินไป

---

## Release gate by change type

### 1) Frontend read-only patch
อย่างน้อยต้องมี:
- route เปิดได้จริง
- content ใหม่ render ออกจริง
- fields เดิมที่สำคัญไม่หาย

### 2) Frontend mutation patch
อย่างน้อยต้องมี:
- API smoke จริง
- read-back verification จริง
- หน้าเว็บสะท้อนผลจริง
- ระบุให้ชัดว่ายังไม่ได้ยืนยัน browser interaction หรือยืนยันแล้ว

### 3) API contract patch
อย่างน้อยต้องมี:
- response shape ใหม่จาก endpoint จริง
- หน้า/flow ที่ใช้ field นั้นยังทำงานจริง
- ระบุชัดว่าไม่ได้กระทบ route อื่นอะไรบ้าง

### 4) Upload/media patch
อย่างน้อยต้องมี:
- happy path
- invalid file type หรือ invalid input
- read-back/detail verification
- ข้อจำกัด dev-only / not production-safe ถ้ายังไม่ production-ready

---

## When to stop and ask for approval again

แม้งานจะดูเล็ก แต่ต้องหยุดและขออนุมัติใหม่ทันทีถ้าเริ่มชนเรื่องเหล่านี้:
- auth / authorization / session
- schema / migration
- dependency versions
- endpoint ใหม่ที่มีผลกว้าง
- env / secret strategy
- deployment / storage strategy
- payment / webhook
- large refactor
- production-hardening ที่กระทบหลาย flow

ห้ามใช้เหตุผลว่า “แค่นิดเดียว” เพื่อข้ามกติกานี้