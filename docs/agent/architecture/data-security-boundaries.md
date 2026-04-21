# Data and Security Boundaries

ใช้ไฟล์นี้สำหรับ backend, API boundaries, database relations, auth/authorization gates, upload/media security และ data consistency
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Backend Required Reading

ก่อนแก้ backend ให้อ่าน:

- controller ที่เกี่ยวข้อง
- service ที่เกี่ยวข้อง
- DTO หรือ validation ที่เกี่ยวข้อง
- `prisma/schema.prisma` ถ้าแตะ DB behavior
- frontend caller ถ้าการเปลี่ยนแปลงมีผลกับ response shape

## API Boundary Rules

- ห้ามเพิ่ม endpoint ใหม่ที่กระทบกว้างโดยไม่มีอนุมัติ
- ถ้าต้องเพิ่มข้อมูลใน response ให้เพิ่มเฉพาะ field ที่จำเป็น
- list endpoint ต้องไม่ expose ข้อมูลเกินจำเป็น
- detail endpoint สามารถให้ข้อมูล relation มากกว่า list ได้ แต่ต้องมีเหตุผล

## Database and Relation Rules

- ต้องรักษา data consistency ระหว่าง customer, serviceLocation, airconUnit และ job
- ห้ามทำ relation ให้หลวมเพื่อความเร็ว
- schema/migration ต้องขออนุมัติก่อนเสมอ
- ห้ามใช้ schema change เพื่อแก้ frontend issue เล็ก ๆ

## Auth and Authorization Gates

- auth, authorization และ session เป็น scope ที่ต้องขออนุมัติก่อนเสมอ
- ถ้ายังไม่มี auth จริง ห้ามเรียก flow ว่า production-safe
- route ที่เป็น technician/customer/dispatcher ต้องไม่ขยาย exposure โดยไม่คิด authorization

## File Upload and Media Security

- photo upload/view ปัจจุบันเป็น dev-only จนกว่าจะมี signed URL/S3/security policy จริง
- ห้ามเปิด public bucket สำหรับรูปหน้างาน
- production media flow ต้องพิจารณา EXIF stripping, metadata sanitization, access control, rollback และ degraded mode
- ห้ามทำ signed URL แบบจริงโดยไม่มี approval pack
