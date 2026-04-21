# E2E Rules

ใช้ไฟล์นี้สำหรับ Playwright/E2E, test isolation และ flaky test handling
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## E2E Scope

- E2E ต้องพิสูจน์ behavior ที่ผู้ใช้เห็นจริงหรือ flow สำคัญจริง
- ห้ามเพิ่ม E2E ที่พึ่งข้อมูลปลอมโดยไม่ชัดเจน
- สำหรับ read-only test ให้ preflight ผ่าน API และ skip ชัดเจนถ้าไม่มี sample data
- สำหรับ mutation test ให้เลือกข้อมูลที่ valid และอ่านกลับเพื่อยืนยันผล

## Mocking Strategy

- ห้าม mock SSR fetch โดยเดาว่า `page.route()` จะดัก server-side fetch ได้
- ถ้า architecture เป็น SSR/Server Component ให้ระบุข้อจำกัดของ mock ให้ชัด
- ถ้า mock ไม่ถูก intercept ให้ถือเป็น verify setup limitation ก่อน ไม่ใช่ app fail

## Flaky Test Rules

- test ต้องไม่พึ่ง timing ที่เปราะบาง
- ต้องรอ response หรือ UI state ที่ชัดเจน
- ถ้า test แก้ข้อมูล shared data ต้อง isolate หรือ reset state ให้เสถียร
- ห้ามแก้ feature code เพื่อซ่อน flaky test ถ้าปัญหาอยู่ที่ test

## Assertion Pattern

- assert จากข้อความหรือ state ที่ render จริง
- ห้ามเดา selector ที่ไม่มีใน component/page จริง
- ถ้าใช้ `data-testid` ต้องมีเหตุผลและไม่ทำให้ UX code เสีย
- ต้องแยก responsibility ของ spec แต่ละไฟล์ให้ชัด
