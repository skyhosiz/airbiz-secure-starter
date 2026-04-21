# Security Baseline

## สิ่งที่ห้ามต่อรอง
- owner/admin ต้องใช้ MFA
- ใช้ least privilege เป็นค่าเริ่มต้น
- Object storage ต้องเป็น private และเข้าถึงผ่าน signed URLs
- ห้าม commit secrets เข้า git
- ทุกการรับส่งข้อมูลต้องเข้ารหัส (HTTPS ใน deployment จริง)
- ต้องมี audit log สำหรับ admin actions และ financial actions
- ต้องทดสอบ backups ไม่ใช่แค่ตั้งค่าไว้
- ต้อง validate input ทุก boundary
- ต้องมี dependency scanning ใน CI
- ต้องมี incident response playbook ก่อน launch

## Security controls ตาม layer
### Identity
- ใช้ managed auth หรือ custom auth ที่ harden แล้ว
- Session cookies: HttpOnly + Secure + SameSite
- Password hashing ด้วย Argon2id หรือ bcrypt พร้อม policy ที่แข็งแรง
- Refresh token rotation
- บังคับ reset password สำหรับ bootstrap account

### Authorization
- Role-based access control
- ตรวจ resource ownership เช่น job ต้องเป็นของ branch, technician หรือ tenant ที่ถูกต้อง
- Route policy ต้อง deny-by-default

### Data
- Data minimization
- Mask PII ใน UI เมื่อไม่จำเป็นต้องเห็นค่าทั้งหมด
- Strip EXIF สำหรับรูปที่ upload
- มี retention policy สำหรับรูปและ log เก่า

### API
- Validation pipe / DTO schema validation
- Rate limiting
- CSRF protection เมื่อมี cookie-based mutation endpoints
- Webhook signature verification สำหรับ LINE

### Infra
- แยก dev/staging/prod
- Daily DB backup + restore drill
- WAF/CDN หน้า production
- Centralized error monitoring

## Initial threat list
- Broken access control ระหว่าง technicians และ branches
- Session/token ถูกขโมย
- Malicious file upload
- Webhook spoofing
- Secrets หลุดใน repo หรือ logs
- PII overexposure ใน exports
- Ransomware / accidental deletion โดยไม่มี restore path
