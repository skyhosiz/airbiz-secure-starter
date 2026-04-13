# AirBiz Secure Starter — Master Plan

## Goal
Build a security-first field-service platform for an air-conditioner service business.

## Business outcome targets
- ลดงานหลุดนัดและการตอบแชตซ้ำ
- เก็บประวัติลูกค้า/เครื่องเป็นระบบ
- เพิ่มงานซ้ำจากการเตือนล้างแอร์อัตโนมัติ
- ลดข้อผิดพลาดจากการคิดราคาและใบงานหน้างาน
- พร้อมต่อยอดเป็น SaaS ให้ร้านอื่น

## Core modules
1. Authentication + RBAC + MFA for owner/admin
2. Customer CRM
3. Address / service locations
4. Aircon unit history per machine
5. Appointment + dispatch
6. Job execution + checklist + before/after photos
7. Quote / invoice / payment
8. LINE notifications + reminders
9. Audit log + reporting
10. Security + backup + incident response

## Suggested releases
### Release 1 — Internal operations MVP
- Login
- Customer CRUD
- Aircon units CRUD
- Job calendar
- Assign technician
- Mobile job sheet
- Invoice + payment status
- Audit log

### Release 2 — Revenue engine
- Automated reminder for periodic cleaning
- Customer self-booking page
- Quote approval link
- Deposit support
- Area-based dispatch

### Release 3 — Expansion
- Multi-branch
- Contract maintenance
- Technician performance analytics
- SaaS tenant isolation

## What "done" means for MVP
- Owner can create and assign jobs
- Technician can see only assigned jobs
- Customer history and machine history are searchable
- Critical actions create audit logs
- Backup + restore path documented and tested
- Basic security tests pass
