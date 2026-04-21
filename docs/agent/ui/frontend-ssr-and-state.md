# Frontend SSR and State Rules

ใช้ไฟล์นี้สำหรับ frontend, SSR, async UI, state ownership และ API data shape
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Required Reading

ก่อนแก้ frontend ให้อ่าน:

- page/component ที่เกี่ยวข้อง
- route ที่เกี่ยวข้อง
- จุดเรียก API จริง
- type/interface ที่ใช้อยู่จริง
- policy module ที่เกี่ยวข้องกับ testing หรือ form ถ้ามี

## SSR / Server Component Rules

- แยก server-side fetch ออกจาก browser fetch ให้ชัด
- ห้าม assume ว่า Playwright `page.route()` ดัก SSR fetch ได้
- ถ้า page เป็น Server Component ให้ verify ผ่าน content ที่ render จริง หรือผ่าน API preflight ที่สัมพันธ์กัน
- อย่าเพิ่ม client state ถ้า server-rendered data เพียงพอ

## API Data Shape

- ห้ามใช้ field ที่ endpoint ไม่ได้ส่งจริง
- ถ้า list endpoint กับ detail endpoint ต่างกัน ต้องอ่าน code path หรือ inspect response จริง
- ห้าม expose ข้อมูลส่วนตัวเกินจำเป็นใน list view
- ถ้าต้องเพิ่ม field ใหม่ ให้เลือก field ที่เล็กที่สุดและ read-only ก่อนเมื่อทำได้

## State Ownership

- state ที่เป็น source of truth ควรอยู่ฝั่ง backend/DB
- UI-only state ต้องสื่อสารชัดว่าไม่ได้ persist
- ห้ามทำให้ผู้ใช้เข้าใจว่า checklist หรือข้อมูล local-only ถูกบันทึกแล้ว

## Error / Empty / Degraded State

- page สำคัญต้องมี empty state ที่เข้าใจง่าย
- error state ต้องไม่ทำให้ UI crash
- degraded mode ต้องบอกว่าผู้ใช้ยังทำอะไรต่อได้บ้าง
- ห้ามซ่อน error โดยไม่อธิบาย path ต่อไป

## Privacy / List Exposure

- list view ต้องแสดงข้อมูลเท่าที่จำเป็น
- detail view จึงค่อยแสดง relation หรือข้อมูลลึกกว่า
- ถ้ายังไม่มี auth/authorization จริง ห้ามออกแบบเหมือน production-safe

## UI Copy

- ใช้ข้อความไทยที่ผู้ใช้ปลายทางเข้าใจง่าย
- ข้อความต้องไม่บอกเกินความจริงของระบบ
- ถ้ายังเป็น dev-only หรือ local-only ต้องระบุให้ชัด
