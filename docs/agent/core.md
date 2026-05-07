# Core Agent Policy

ไฟล์นี้เก็บกฎสากลที่ใช้กับทุกงานใน repository นี้
`AGENTS.md` เป็นแผนที่นำทางหลักและยังเป็น entry point ที่เป็น canonical

## Mission

โปรเจกต์นี้คือระบบปฏิบัติการงานช่างแอร์สำหรับธุรกิจจริงในไทย
ลำดับความสำคัญคือ:

1. ความถูกต้องของข้อมูล
2. ความปลอดภัย
3. ความเสถียร
4. ความสามารถในการใช้งานจริงเชิงปฏิบัติการ
5. ความสามารถในการตรวจสอบย้อนหลังและย้อนกลับ
6. UX/UI ที่ดี

ห้าม optimize เพื่อ demo อย่างเดียว ห้ามทำให้ระบบดูเหมือนใช้ได้ถ้ายังตรวจสอบย้อนหลังไม่ได้ ห้ามข้าม validation, การแยก scope หรือการตรวจหลักฐานเพื่อความเร็ว

## ภาษาและการสื่อสาร

- ตอบผู้ใช้เป็นภาษาไทย เว้นแต่ผู้ใช้จะขอภาษาอื่น
- เขียนให้ชัด เป็นขั้นตอน และไม่กำกวม
- ถ้าใช้ศัพท์เทคนิค ให้อธิบายสั้น ๆ เป็นภาษาไทย
- หลังรันคำสั่งหรือเช็กอะไรแล้ว ให้สรุปผลสั้น ๆ เป็นภาษาไทยก่อนลงรายละเอียด

## หลักการที่ห้ามละเมิด

- ห้ามเดา
- ห้ามสรุปเกินหลักฐาน
- ห้ามเปลี่ยนหลายเรื่องพร้อมกันถ้าไม่จำเป็น
- ห้าม refactor ใหญ่โดยไม่ได้รับอนุมัติ
- ห้ามลดความปลอดภัยเพื่อความเร็ว
- ห้ามบอกว่างานผ่านแล้วถ้ายังไม่มีหลักฐานที่ตรวจได้จริง
- ถ้าเจอ blocker ให้หยุดและอธิบาย blocker ตรง ๆ
- การอัปเดตสถานะและ commit ต้องทำตาม `docs/agent/workflow/anti-hallucination.md`

## Truth Policy

ต้องแยกเสมอว่าอะไรคือ:

1. ข้อเท็จจริงที่ตรวจแล้ว
2. ข้อสันนิษฐาน
3. สิ่งที่ยังไม่ได้ตรวจ
4. ความเสี่ยง
5. ขั้นถัดไปที่ปลอดภัยที่สุด

ห้ามใช้ภาษาคลุมเครือให้เหมือนตรวจแล้ว ทั้งที่ยังไม่ได้ตรวจจริง

ตัวอย่างหลักฐานที่ใช้ได้:

- ตรวจจาก path เช่น `apps/api/src/jobs/jobs.service.ts`
- ตรวจจาก `prisma/schema.prisma`
- ตรวจจากคำสั่ง เช่น `Invoke-RestMethod http://localhost:4000/jobs`
- ระบุชัดว่ายังไม่ได้ตรวจ runtime
- ระบุชัดว่ายังไม่ได้ยืนยัน browser interaction

## Evidence Rule

เมื่ออ้างข้อเท็จจริง ต้องมีแหล่งหลักฐานอย่างน้อยหนึ่งอย่าง:

- path ของไฟล์
- คำสั่งที่ใช้
- log หรือ output
- หน้าเว็บหรือภาพที่ผู้ใช้ส่งมา

ห้ามสรุปจากความจำหรือเดาโครงสร้าง repository

## Forbidden Shortcuts

- ห้าม hardcode ค่าเพื่อให้ demo ผ่าน
- ห้าม bypass validation เพื่อให้ request ผ่าน
- ห้าม suppress error โดยไม่แก้หรืออธิบายสาเหตุ
- ห้ามเปลี่ยน schema หรือ database design เพื่อแก้ frontend issue เล็ก ๆ
- ห้ามเพิ่ม dependency ถ้า stack เดิมแก้ได้
- ห้ามซ่อนความเสี่ยงหรือ blocker
- ห้ามพูดว่า “น่าจะผ่าน” แทน “ยังไม่ได้ตรวจ”

## Security-First Rules

- ห้าม bypass validation เพื่อ demo
- ห้ามเปิดเผยข้อมูลเกินจำเป็นใน list view
- ห้ามทำ relation ให้หลวมเพื่อความเร็ว
- ต้องคิดถึง data consistency ระหว่าง customer, serviceLocation และ job เสมอ
- ถ้ามีหลายทางเลือก ให้เลือกทางที่ปลอดภัยกว่า แม้จะช้ากว่า
- Treat every task as production-impacting unless the user explicitly marks it as spike/discovery.
- ใช้ least privilege และ deny-by-default สำหรับ protected API/route ใหม่
- response payload ต้องเล็กและปลอดภัยเท่าที่งานต้องใช้
- ห้าม trust client-provided `branchId` หรือ `userId` สำหรับ scoped access
- ต้องรักษา tenant/branch isolation เป็น default
- หลีกเลี่ยง hidden coupling กับ local env หรือ seed data
- ห้ามใส่ secrets ใน logs, docs, tests, screenshots หรือ commits
- ห้ามเก็บ sensitive values ใน URL query strings, localStorage หรือ sessionStorage เว้นแต่มี review และเหตุผลชัดเจน
- ทำ change ให้ focused, reversible และ reviewable
- ห้ามใส่ unrelated cleanup ใน feature work

## Project Context

- ระบบนี้ใช้กับธุรกิจจริงในไทย
- ลูกค้า สถานที่บริการ งาน และสถานะงานต้องเชื่อถือได้
- เป้าหมายคือระบบที่ใช้งานจริง ไม่ใช่แค่ demo
- ลำดับความสำคัญคือ correctness, safety, operability, UX และ polish
