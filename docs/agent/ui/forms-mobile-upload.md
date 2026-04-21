# Forms, Mobile, Upload, and Degraded Mode Rules

ใช้ไฟล์นี้สำหรับ form UX, mutation UX, upload UX, mobile UX, slow network และ degraded mode
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Forms

- form ต้องลด error ของผู้ใช้จริง
- validation ฝั่ง UI ช่วย UX ได้ แต่ห้ามแทน backend validation
- ถ้า browser validation เป็นภาษาอังกฤษและทำให้ผู้ใช้สับสน ให้เสนอ UX ในหน้าเป็นทางเลือกแรก
- ห้าม submit อัตโนมัติถ้า flow ไม่ได้กำหนดไว้ชัด

## Mutation UX

- mutation ต้องมี feedback ที่ชัดเจน
- ต้องรอ response จริงก่อนสรุปผล
- หลัง mutate ให้ read back หรือ verify state ที่เกี่ยวข้องเมื่อจำเป็น
- ห้ามเปลี่ยน API contract เพื่อแก้ UX เล็ก ๆ ถ้าไม่จำเป็น

## Upload UX

- upload รูปในโปรเจกต์นี้ยังถือว่าเสี่ยงสูงกว่างาน UI ปกติ
- dev-only upload/view ต้องระบุว่าไม่ production-safe
- ห้ามทำให้ผู้ใช้เข้าใจว่ามี signed URL หรือ S3 ถ้ายังไม่ได้ทำจริง
- ห้ามเพิ่ม production media behavior โดยไม่มี security review

## Mobile UX

- technician flow ต้องคำนึงถึง mobile-first
- action สำคัญต้องกดง่าย อ่านง่าย และลดการกดพลาด
- ห้าม polish visual หนัก ๆ ก่อน flow หลักนิ่ง

## Slow Network / Degraded Mode

- ถ้า network ช้า ต้องมี loading/pending state ที่เข้าใจง่ายเมื่อเหมาะสม
- error message ต้องบอกทางไปต่อ
- ถ้า feature ยังไม่พร้อม production ให้สื่อสารข้อจำกัดตรง ๆ
