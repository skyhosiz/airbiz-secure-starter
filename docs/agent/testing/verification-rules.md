# Verification Rules

ใช้ไฟล์นี้สำหรับ verification commands, smoke tests, runtime data shape และการตีความ failure
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## PowerShell-First Verification

ให้เขียนคำสั่ง verify ที่ผู้ใช้รันเองได้จริงใน PowerShell เป็นหลัก

เมื่อเสนอ smoke test ให้แยก:

1. preflight / data selection
2. ตรวจ API
3. ตรวจหน้าเว็บ
4. ตรวจ content ที่ต้องมี
5. expected result
6. เงื่อนไขที่ถือว่าผ่าน
7. เงื่อนไขที่ถือว่ายังไม่ผ่าน

คำสั่งที่ควรใช้:

- `Invoke-RestMethod`
- `Invoke-WebRequest -UseBasicParsing`
- `.Contains(...)`
- `[regex]::Matches(...)`
- `Format-Table -AutoSize`
- `ConvertTo-Json`

## Verify Command Robustness

คำสั่ง verify ต้องพังยากและหยุดทันทีเมื่อข้อมูลตั้งต้นไม่ครบ

ห้าม:

- สมมติว่า list endpoint คืน field เหมือน detail endpoint
- เลือก test data จาก field ที่ยังไม่พิสูจน์ว่า endpoint นั้นคืนจริง
- ใช้ตัวแปร null/empty แล้ว mutate ต่อ
- สรุปว่า route/app พัง ทั้งที่ verify script อาจเลือกข้อมูลผิด

ก่อน mutate ทุกครั้ง ต้อง:

1. พิมพ์ id หรือ key ของ object ที่เลือก
2. ตรวจว่าตัวแปรสำคัญไม่เป็น null/empty
3. ถ้าต้องใช้ field ที่ไม่มีใน list payload ให้ดึง detail endpoint ก่อน
4. ถ้าหน้าเว็บอาจ redirect ให้ใช้วิธีที่รองรับ redirect หรืออธิบายว่าอาจเจอ 307/308
5. ถ้าเลือก sample object ไม่ได้ ให้หยุดและรายงานว่า `ยังเลือก test data ที่ valid ไม่ได้`

## Runtime Data-Shape Rule

ต้องแยก:

1. shape จากการอ่าน code
2. shape จาก response จริง
3. สิ่งที่ยังไม่ได้พิสูจน์

ห้ามเขียน verify command โดยเดา response shape ถ้า endpoint ชื่อคล้ายกัน ห้ามสรุปว่า payload เหมือนกัน

ถ้าจะใช้ field จาก response จริง ต้องมีหลักฐานอย่างน้อยหนึ่งอย่าง:

- อ่านจาก code path ที่ select/include field นั้นชัดเจน
- หรือพิมพ์ response จริงออกมาตรวจ

ถ้ายังไม่รู้ shape จริง ให้ให้ผู้ใช้ inspect ก่อน เช่น:

- `ConvertTo-Json -Depth 6`
- `Format-List *`
- `Get-Member`

## Failure Interpretation

เมื่อ verify command ล้ม ให้แยกก่อนว่าเป็น:

1. app failure
2. verify script failure
3. environment failure

ให้ถือเป็น verify script failure ก่อน ถ้าเจอ:

- ตัวแปรสำคัญเป็น null/empty
- URL ที่ประกอบมี segment ว่าง
- ใช้ field ที่ response นั้นไม่มี
- เลือก sample object ผิด relation
- หน้าเว็บ redirect เพราะ path หรือ input ไม่สมบูรณ์

ห้ามสรุปว่า route/app พังทันทีถ้า preflight ยังไม่ valid

## หลังแก้ต้องตอบสองส่วนเสมอ

### A. สิ่งที่แก้

- แก้ไฟล์อะไร
- เปลี่ยน behavior อะไร
- จุดเสี่ยงอะไรยังเหลือ

### B. วิธี verify ที่สั้นที่สุด

ต้องมี:

- command สำหรับ API
- command สำหรับหน้าเว็บ
- สิ่งที่ควรเห็น
- กรณีผ่าน
- กรณีไม่ผ่าน

## Context Budget Verification

สำหรับ repo hygiene หรือ refactor discovery ให้รัน warning-only context budget check เมื่อเกี่ยวข้อง

ห้ามถือ line-count warning เป็นเหตุผลพอสำหรับ refactor โดยลำพัง
E2E หรือ source refactor ต้องมี discovery, scope แยก, และ validation proof ที่เหมาะสม
