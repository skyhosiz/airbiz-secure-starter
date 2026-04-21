# AirBiz Secure Starter - Master Plan

## เป้าหมาย
สร้าง platform งานบริการภาคสนามแบบ security-first สำหรับธุรกิจบริการแอร์

## ผลลัพธ์ทางธุรกิจที่ต้องการ
- ลดงานหลุดนัดและการตอบแชตซ้ำ
- เก็บประวัติลูกค้าและเครื่องแอร์อย่างเป็นระบบ
- เพิ่มงานซ้ำจากการแจ้งเตือนล้างแอร์อัตโนมัติ
- ลดข้อผิดพลาดจากการคิดราคาและใบงานหน้างาน
- พร้อมต่อยอดเป็น SaaS ให้ร้านอื่น

## Module หลัก
1. Authentication + RBAC + MFA สำหรับ owner/admin
2. Customer CRM
3. Address / service locations
4. ประวัติเครื่องแอร์รายเครื่อง
5. Appointment + dispatch
6. Job execution + checklist + before/after photos
7. Quote / invoice / payment
8. LINE notifications + reminders
9. Audit log + reporting
10. Security + backup + incident response

## Release ที่แนะนำ
### Release 1 - Internal operations MVP
- Login
- Customer CRUD
- Aircon units CRUD
- Job calendar
- Assign technician
- Mobile job sheet
- Invoice + payment status
- Audit log

### Release 2 - Revenue engine
- Automated reminder สำหรับ periodic cleaning
- Customer self-booking page
- Quote approval link
- Deposit support
- Area-based dispatch

### Release 3 - Expansion
- Multi-branch
- Contract maintenance
- Technician performance analytics
- SaaS tenant isolation

## ความหมายของคำว่า done สำหรับ MVP
- Owner สร้างและ assign งานได้
- Technician เห็นเฉพาะงานที่ได้รับมอบหมาย
- ค้นหา customer history และ machine history ได้
- Critical actions สร้าง audit logs
- มีเอกสารและทดสอบ backup + restore path แล้ว
- Basic security tests ผ่าน
