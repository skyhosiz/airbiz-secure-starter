# Engineering Decision Rules

เอกสารนี้ใช้เป็นคู่มือสำหรับตัดสินใจเชิงวิศวกรรมให้สอดคล้องกับ Project Constitution

---

## 1) Rules for dependencies and frameworks

### 1.1 ห้ามใช้คำว่า `latest` ใน production release
เหตุผล:
- reproducibility แย่
- build วันนี้กับพรุ่งนี้อาจได้ผลต่างกัน
- ช่องโหว่หรือ breaking change อาจเข้าแบบเงียบ ๆ

### 1.2 ต้อง pin version และ commit lockfile
ขั้นต่ำก่อนเปิดระบบจริง:
- package version ต้อง lock
- lockfile ต้อง commit
- dependency scan ต้องรันใน CI

### 1.3 เลือก dependencies เท่าที่จำเป็น
ผ่านเกณฑ์ก่อนเพิ่ม:
- จำเป็นจริงหรือไม่
- มี maintainer active หรือไม่
- มี security history แย่หรือไม่
- ทางเลือก built-in หรือเบากว่ามีไหม

---

## 2) Rules for backend design

### 2.1 API ทุกตัวต้องมี 4 ชั้น
1. authentication
2. authorization
3. validation
4. auditability (ถ้าเป็น action สำคัญ)

### 2.2 Deny by default
- route ใหม่ต้อง explicit ว่าใครใช้ได้
- ถ้ายังไม่ระบุ policy ให้ถือว่าใช้ไม่ได้

### 2.3 Controller ต้องบาง
- business logic อยู่ใน service
- policy check แยกชัด
- DTO/schema validation แยกชัด

### 2.4 Jobs และ background work
งานต่อไปนี้ไม่ควรทำใน request หลัก:
- ส่ง LINE
- สร้าง report หนัก
- ลบ/ย่อรูป
- sync กับ provider ภายนอก
- cleanup ข้อมูลจำนวนมาก

ให้ใช้ queue และ retry policy

---

## 3) Rules for database design

### 3.1 ข้อมูลหลักที่ต้องมี owner ชัดเจน
ทุก record สำคัญต้องรู้ว่าเป็นของ:
- branch ไหน
- customer ไหน
- job ไหน
- user ไหนที่สร้าง/แก้ล่าสุด

### 3.2 Soft delete ใช้เฉพาะกรณีที่คุ้ม
ใช้กับข้อมูลที่ต้อง audit หรือกู้ได้ เช่น:
- customers
- aircon_units
- jobs

แต่ไม่ใช้พร่ำเพรื่อกับตารางที่โตเร็วโดยไม่มีประโยชน์

### 3.3 Index ต้องตาม query จริง
ต้องมี index สำหรับ:
- customer phone
- job status + appointment date
- branch_id
- technician assignment
- invoice/payment status

### 3.4 ห้ามเก็บข้อมูลส่วนตัวเกินจำเป็น
ตัวอย่างที่ไม่ควรเก็บถ้าไม่จำเป็นจริง:
- เลขบัตรประชาชน
- ข้อมูลบัตรเครดิต
- รูปที่ยังมี EXIF/GPS โดยไม่ลบ

---

## 4) Rules for auth and access control

### 4.1 Role อย่างเดียวไม่พอ
ต้องมี resource-based authorization ด้วย เช่น:
- technician role จริง แต่ต้องเช็กด้วยว่างานนี้ถูก assign ให้คนนั้นหรือไม่
- dispatcher role จริง แต่ต้องเช็กว่าสาขาเดียวกันหรือไม่

### 4.2 MFA policy
- owner/admin: required
- dispatcher/accountant: strongly recommended, เตรียมบังคับเมื่อระบบนิ่ง
- technician: optional ในระยะแรก แต่ต้องมี path ให้เปิดใช้ได้

### 4.3 Bootstrap access
- ห้ามใช้ admin default ถาวร
- บัญชีแรกต้องถูกบังคับเปลี่ยนรหัส
- ต้องมีวิธี revoke access ได้ทันทีเมื่อพนักงานออก

---

## 5) Rules for frontend and UX

### 5.1 80% ของผู้ใช้ต้องจบงานหลักได้ใน 3 คลิกใหญ่หรือน้อยกว่า
งานหลักเช่น:
- เปิดใบงานวันนี้
- โทรหาลูกค้า
- เปลี่ยนสถานะงาน
- ดูที่อยู่หน้างาน
- แนบรูปก่อน/หลัง

### 5.2 Mobile-first จริง ไม่ใช่ย่อ desktop ลงมือถือ
- ปุ่มใหญ่พอ
- contrast ชัด
- load เร็ว
- ใช้งานกลางแดดได้พอสมควร

### 5.3 ฟอร์มต้องป้องกันความผิดพลาด
- มี default ที่ปลอดภัย
- required fields เฉพาะที่จำเป็น
- มี inline validation
- มี save draft ถ้างานยาว

---

## 6) Rules for file uploads

### 6.1 รับเฉพาะชนิดไฟล์ที่ whitelist
- image/jpeg
- image/png
- image/webp

### 6.2 ทุกไฟล์ต้องผ่านขั้นตอนนี้
1. ตรวจ content-type
2. ตรวจขนาด
3. เปลี่ยนชื่อไฟล์ใหม่
4. strip metadata
5. เก็บ private storage
6. เปิดผ่าน signed URL

---

## 7) Rules for logging and observability

### 7.1 ห้าม log PII เกินจำเป็น
- ไม่ log เบอร์เต็มถ้าไม่จำเป็น
- ไม่ log token/session/secret
- sanitize request body สำหรับ endpoint สำคัญ

### 7.2 Error ต้องผูก trace id ได้
ต้องตามจาก:
- request
- user
- branch
- job
- external provider response

### 7.3 Alert ต้อง actionable
ทุก alert ต้องตอบได้ว่า:
- ใครได้รับ
- ภายในกี่นาที
- ต้องทำอะไรทันที
- ต้อง escalate เมื่อไร

---

## 8) Rules for reliability and incident handling

### 8.1 Define degraded mode ไว้ล่วงหน้า
ตัวอย่าง:
- LINE ล่ม → ระบบยังสร้างงานได้ แต่ส่ง pending notification
- storage มีปัญหา → ปิด upload ชั่วคราว แต่ปิดงานได้
- analytics ล่ม → ระบบหลักยังต้องใช้ได้

### 8.2 Restore ต้องซ้อม
- backup ที่ไม่เคย restore = ยังเชื่อถือไม่ได้
- ต้องมี restore drill อย่างน้อยใน staging

---

## 9) Rules for release management

### 9.1 ก่อน merge
- lint ผ่าน
- tests ผ่านตามระดับความเสี่ยง
- reviewer อย่างน้อย 1 คน ถ้ามีทีม
- security-sensitive change ต้อง review เพิ่ม

### 9.2 ก่อน deploy
- migration review แล้ว
- rollback path ชัด
- release notes ชัด
- monitors/alerts พร้อม

### 9.3 หลัง deploy
- เช็ก health
- เช็ก error rate
- เช็ก login และ flow สำคัญ
- เปิดดู alert 30–60 นาทีแรกอย่างใกล้ชิด

---

## 10) Rules for roadmap prioritization

จัดลำดับงานด้วยคะแนนรวมจาก:
- Business impact
- Security impact
- User pain relief
- Complexity
- Time to value
- Operational risk

งานที่ได้คะแนนสูงสุดควรเป็นพวก:
- appointment reliability
- machine history
- reminder automation
- invoice/payment visibility
- auditability

งานที่มักควรถูกเลื่อน:
- theme customization
- advanced chart ที่ไม่ช่วยตัดสินใจ
- native apps ตั้งแต่แรก
- AI feature ที่ยังไม่มีข้อมูลพอ
