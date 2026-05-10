# Demo Script 3 นาที

เอกสารนี้เป็น script สำหรับ demo Airbiz Service OS แบบสั้น โดยเน้น product core ที่มีอยู่จริงใน repo ตอนนี้ ไม่รวม feature ที่ยังไม่ได้ implement เช่น LINE ส่งจริง, PromptPay QR, OCR, bank API, public portal หรือ receipt/tax invoice

## เป้าหมาย demo

แสดง flow ธุรกิจบริการแอร์ในไทยตั้งแต่งานช่างจนถึง invoice/payment proof และ reminder dry-run preview:

```text
job detail
-> create invoice
-> Thai payment instructions
-> slip upload
-> staff verification
-> paid invoice
-> LINE reminder dry-run preview
```

## Script

### 0:00-0:30 เปิดภาพรวมงาน

หน้าที่เปิด: job detail

คำบรรยาย:

> นี่คือ Airbiz Service OS สำหรับธุรกิจบริการแอร์ในไทย ตัวอย่างนี้เริ่มจากหน้างานจริงที่มีข้อมูลลูกค้า สถานที่บริการ เครื่องแอร์ ประเภทงาน เวลานัด และช่างที่เกี่ยวข้อง ระบบนี้ออกแบบเป็น internal MVP ไม่ใช่ public customer portal

จุดที่ชี้:

- ลูกค้า
- สถานที่บริการ
- เครื่องแอร์
- ประเภทงาน
- สถานะงาน
- ข้อมูลช่าง

### 0:30-0:55 สร้าง invoice จาก job

หน้าที่เปิด: invoice section บน `/jobs/[id]`

คำบรรยาย:

> หลังจบงานหรือพร้อมเรียกเก็บเงิน owner/admin สามารถสร้างใบแจ้งหนี้จาก job detail ได้โดยตรง ไม่ต้องส่ง branchId จาก client เพราะ API ใช้ branch จาก session user เป็น source of truth

จุดที่ชี้:

- create invoice form
- subtotal
- tax amount
- optional due date
- redirect ไป invoice detail หลังสร้างสำเร็จ

### 0:55-1:25 Thai payment instructions

หน้าที่เปิด: invoice detail

คำบรรยาย:

> หน้า invoice detail แสดงคำแนะนำการชำระเงินแบบไทย เน้น PromptPay หรือโอนธนาคาร และบอกชัดว่าหลังโอนต้องส่งสลิปให้ทีมงานตรวจสอบ ระบบยังไม่ตรวจสอบเงินเข้าอัตโนมัติ

จุดที่ชี้:

- invoice number เป็น payment reference
- invoice total
- due date
- Thai banking/manual transfer wording
- manual verification warning

### 1:25-1:55 อัปโหลดสลิป

หน้าที่เปิด: slip upload form

คำบรรยาย:

> staff สามารถอัปโหลดรูปสลิปที่ได้รับจากลูกค้าเป็นหลักฐานได้ ระบบรับไฟล์รูปภาพ และเก็บเป็น payment proof สำหรับรอตรวจสอบ แต่สลิปยังไม่ถือว่าเงินเข้าจริง

จุดที่ชี้:

- amount
- method เช่น PromptPay/transfer
- payment slip image input
- reference
- สถานะหลัง upload เป็น pending verification

### 1:55-2:25 Staff verification

หน้าที่เปิด: payment history บน invoice detail

คำบรรยาย:

> staff ที่มีสิทธิ์สามารถเปิดดูสลิปผ่าน protected slip link แล้วตรวจสอบกับรายการเงินจริงในบัญชีธนาคาร ก่อนกด verify หรือ reject หากข้อมูลไม่ตรง

จุดที่ชี้:

- View slip
- payment status
- verify button
- reject reason
- หลัง verify invoice เป็น `PAID`

### 2:25-2:50 LINE reminder dry-run preview

หน้าที่เปิด: API dry-run หรือ test/API proof ที่แสดง reminder preview

คำบรรยาย:

> ส่วน reminder ตอนนี้เป็น dry-run preview เท่านั้น ใช้ดูข้อความภาษาไทยสำหรับ invoice reminder และ job appointment reminder โดยไม่ส่ง LINE จริง ไม่ใช้ LINE token และไม่ persist queue

จุดที่ชี้:

- `GET /reminders/dry-run?type=invoice`
- `GET /reminders/dry-run?type=job`
- `sent: false`
- masked recipient data

### 2:50-3:00 ปิดท้าย

คำบรรยาย:

> สรุปคือ core flow ตอนนี้ครอบคลุมงานบริการแอร์จนถึงการเก็บเงินแบบไทยและการตรวจสอบสลิปโดย staff แล้ว แต่ยังตั้งใจไม่รวม automation เสี่ยงสูง เช่น OCR, bank API, payment gateway, LINE ส่งจริง หรือ tax invoice จนกว่าจะออกแบบ security และ operations เพิ่มเติม

## สิ่งที่ไม่ควรพูดใน demo

- อย่าบอกว่าเป็น production SaaS สำเร็จรูป
- อย่าบอกว่าสลิปยืนยันเงินเข้าอัตโนมัติ
- อย่าบอกว่ามี OCR หรือ bank reconciliation
- อย่าบอกว่าส่ง LINE จริงแล้ว
- อย่าบอกว่ามี public customer portal หรือ receipt/tax invoice
