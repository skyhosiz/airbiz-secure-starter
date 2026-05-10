# Screenshots Checklist

เอกสารนี้เป็น checklist สำหรับ capture screenshots ภายหลังเท่านั้น ไม่มีรูปภาพถูกสร้างหรือ commit ในงานนี้

## หลักการ capture

- ใช้ข้อมูล local/dev หรือ demo data เท่านั้น
- อย่าแสดง secrets, env values, tokens, cookies, session data, recovery codes หรือ private customer data จริง
- ถ้าข้อมูลลูกค้า/เบอร์โทร/LINE ID เป็นข้อมูลจริง ให้ mask ก่อน capture
- ตั้งชื่อไฟล์ตามลำดับ flow เพื่อใช้ประกอบ README/portfolio ได้ง่าย
- อย่า capture หน้าจอที่สื่อว่าระบบส่ง LINE จริงหรือ verify payment อัตโนมัติ

## Screenshot List

- [ ] `01-job-detail-before-invoice.png`
  - job detail ก่อนสร้าง invoice
  - ควรเห็น customer, service location, aircon unit, service type, technician/job status

- [ ] `02-create-invoice-from-job.png`
  - invoice section บน job detail
  - ควรเห็น subtotal, tax amount, due date และ create invoice action

- [ ] `03-invoice-detail-thai-payment-instructions.png`
  - invoice detail หลังสร้าง invoice
  - ควรเห็น invoice number, total, due date และ Thai payment instructions

- [ ] `04-slip-upload.png`
  - payment slip upload form
  - ควรเห็น amount, method, slip image input และ wording ว่า staff ต้องตรวจสอบ

- [ ] `05-payment-pending-verification.png`
  - payment history หลัง upload slip
  - ควรเห็น status `PENDING_VERIFICATION` และ protected `View slip`

- [ ] `06-invoice-paid-after-verification.png`
  - invoice detail หลัง staff verify payment
  - ควรเห็น invoice status `PAID`

- [ ] `07-line-reminder-dry-run-preview.png`
  - reminder dry-run preview
  - ควรเห็น `sent: false`, Thai message preview และ masked recipient data

- [ ] `08-e2e-proof-zero-failed-zero-skipped.png`
  - validation output จาก focused E2E
  - ควรเห็น passed count, `0 failed`, `0 skipped`

## สิ่งที่ยังไม่ควร capture เป็น feature

- PromptPay QR
- OCR result
- bank API/payment gateway status
- LINE message sent confirmation
- public customer portal
- receipt/tax invoice
- production object storage/S3
- monitoring dashboard หรือ deployment URL
