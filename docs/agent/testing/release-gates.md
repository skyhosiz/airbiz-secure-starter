# Release Gates and Approval Rules

ใช้ไฟล์นี้เมื่อสรุป pass/fail เตรียม release gate หรือเริ่มชน scope ที่ต้องขออนุมัติใหม่
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Evidence Checklist Before Saying PASS

ก่อนพูดว่า “ผ่านแล้ว” ต้องมีหลักฐานเหมาะสมกับงานก้อนนั้น

สำหรับ backend patch อย่างน้อยต้องมี:

- diff ที่ชัด
- compile หรือ type check ถ้าเกี่ยวข้อง
- API response จริงหรือ command output จริง

สำหรับ frontend patch อย่างน้อยต้องมี:

- route เปิดได้
- content ที่ต้องมีอยู่จริงใน HTML หรือภาพหน้าเว็บ
- ถ้ามี interaction สำคัญ ต้องมีหลักฐานว่า interaction ผ่านจริง หรือระบุว่ายังไม่ได้ตรวจ interaction จริง

สำหรับ end-to-end flow อย่างน้อยต้องมี:

- input จริง
- response จริง
- หน้าเว็บหรือ list/update ที่สะท้อนผลจริง

ถ้าหลักฐานไม่ครบ ให้ใช้คำที่ระบุระดับ เช่น:

- ผ่านในระดับ compile
- ผ่านในระดับ API smoke test
- ผ่านในระดับ HTML/content smoke test
- ยังไม่ได้ยืนยัน browser interaction จริง

## Approval Gates

ต้องขออนุมัติก่อนแตะ:

- auth / authorization / session
- schema / migration
- dependency
- lint/build/test config
- payment / webhook
- secret/env strategy
- deployment
- endpoint ใหม่ที่กว้าง
- large refactor
- behavior change ที่กระทบหลาย flow

ถ้าพบว่าต้องขยาย scope ไปยังรายการเหล่านี้ ให้หยุดและเสนอ scope ใหม่ก่อน

## Commit / Push / Merge Gates

- ห้าม commit ก่อน validation ที่เกี่ยวข้องผ่านและ diff ถูก review แล้ว
- ห้าม commit secrets, generated junk, test artifacts หรือ unrelated files
- ห้าม push เว้นแต่ผู้ใช้สั่งชัดเจน
- ห้าม push `main` โดยตรง
- ห้าม force push เว้นแต่ผู้ใช้ authorize ชัดเจน
- PR body ต้องไม่มี placeholder และต้องใส่ validation output จริง
- ห้ามใช้คำว่า `codex` ใน branch, PR title, PR heading หรือ commit message
- ห้าม merge จนกว่า PR scope สะอาดและมี validation proof
- squash merge ต้องใช้ explicit subject และห้ามปล่อย default title ที่เติม `(#PR)`
- หลัง merge ต้อง sync local `main` ก่อนเริ่มงานใหม่
- ลบ feature branch ได้เฉพาะหลังยืนยันว่า merge แล้วและ cleanup ปลอดภัย

## Release Readiness Language

ห้ามพูดว่า “ระบบพร้อม production” ถ้ายังมี risk หลัก เช่น:

- ไม่มี auth/authorization จริง
- ไม่มี production-safe photo flow
- ไม่มี CI/server-side enforcement
- ยังไม่ได้ทดสอบ deployment จริง
- ยังไม่มี rollback/degraded-mode strategy
