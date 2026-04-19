# Testing and Verification Rules

## เป้าหมาย
เอกสารนี้เป็นกฎเฉพาะทางสำหรับการเขียน verify command, smoke test, การตีความผลล้มเหลว, การตรวจ runtime data shape และการคุม E2E/flaky tests ให้สอดคล้องกับ `AGENTS.md`

ห้ามเขียนคำสั่งทดสอบจากความเดา  
ห้ามสรุปว่า app พัง ทั้งที่ verify script หรือ environment ยังไม่ถูกต้อง

---

## PowerShell-first testing rule

ให้เขียนคำสั่ง verify ที่ผู้ใช้รันเองได้จริงใน PowerShell เป็นหลัก

เมื่อเสนอ smoke test ให้แยกเป็น:
1. preflight / data selection
2. เช็ก API
3. เช็กหน้าเว็บ
4. เช็ก content ที่ต้องมี
5. expected result
6. เงื่อนไขที่ถือว่าผ่าน
7. เงื่อนไขที่ถือว่ายังไม่ผ่าน

ตัวอย่างแนวที่ควรใช้:
- `Invoke-RestMethod`
- `Invoke-WebRequest -UseBasicParsing`
- `.Contains(...)`
- `[regex]::Matches(...)`
- `Format-Table -AutoSize`

---

## Verify command robustness rule

คำสั่ง verify ต้องออกแบบให้พังยาก และต้องหยุดทันทีเมื่อข้อมูลตั้งต้นไม่ครบ

### ห้ามทำ
- ห้ามสมมติว่า list endpoint คืน field เหมือน detail endpoint
- ห้ามเลือก test data จาก field ที่ยังไม่ได้พิสูจน์ว่า endpoint นั้นคืนจริง
- ห้ามใช้ตัวแปรที่อาจเป็น null/empty แล้วไปรันคำสั่ง mutate ต่อ
- ห้ามสรุปว่า route/app พัง ถ้ายังมีโอกาสที่ verify script เลือกข้อมูลผิดเอง

### ต้องทำก่อน mutate ทุกครั้ง
1. พิมพ์ id หรือ key ของ object ที่เลือกมาใช้ทดสอบ
2. ตรวจว่าตัวแปรสำคัญไม่เป็น null/empty ก่อน
3. ถ้าต้องใช้ field ที่ไม่มีใน list payload ให้ไปดึง detail endpoint ก่อน
4. ถ้าหน้าเว็บอาจ redirect ให้ใช้วิธีที่รองรับ redirect หรืออธิบายว่าจะเจอ 307/308 ได้
5. ถ้าเลือก sample object ไม่ได้ ต้องหยุดและรายงานว่า "ยังเลือก test data ที่ valid ไม่ได้"

### รูปแบบที่ควรใช้
- preflight: เลือก object และพิมพ์ id ก่อน
- happy path
- invalid input
- relation mismatch / authorization mismatch (ถ้าเกี่ยว)
- read back verification

---

## Runtime data-shape rule

Agent ต้องแยกให้ออกระหว่าง:
1. shape ของข้อมูลจากการอ่านโค้ด
2. shape ของข้อมูลจาก response จริง
3. สิ่งที่ยังไม่ได้พิสูจน์

กฎ:
- ห้ามเขียน verify command โดยอิง shape ของ response จากความเดา
- ถ้า endpoint A กับ endpoint B ชื่อคล้ายกัน ห้ามสรุปว่า payload เหมือนกัน
- ถ้าจะใช้ field จาก response จริง ต้องมีหลักฐานอย่างน้อยหนึ่งอย่าง:
  - อ่านจาก code path ที่ select/include field นั้นชัดเจน
  - หรือพิมพ์ response จริงออกมาตรวจ
- ถ้ายังไม่รู้ shape จริง ให้สั่งผู้ใช้รันคำสั่ง inspect ก่อน เช่น:
  - `ConvertTo-Json -Depth 6`
  - `Format-List *`
  - `Get-Member`

---

## Failure interpretation rule

เมื่อ verify command ล้ม ให้แยกก่อนว่าเป็น:
1. app failure
2. verify script failure
3. environment failure

### ให้ถือเป็น verify script failure ก่อน ถ้าเจออย่างใดอย่างหนึ่ง
- ตัวแปรสำคัญเป็น null/empty
- URL ที่ประกอบขึ้นมามี segment ว่าง
- ใช้ field ที่ response นั้นไม่มี
- เลือก sample object ผิด relation
- หน้าเว็บ redirect เพราะ path หรือ input ไม่สมบูรณ์

### ห้ามสรุปว่า route/app พังทันที ถ้า:
- error เป็นผลต่อเนื่องจาก null variable
- request path ไม่สมบูรณ์
- preflight selection ยังไม่ valid
- ยังไม่ได้พิมพ์ response shape จริง

เวลารายงาน ต้องใช้คำแยกชัด:
- "verify script fail"
- "app fail"
- "env/runtime fail"

---

## E2E / flaky test rules

### 1) ทุก E2E ที่ mutate ข้อมูลจริง ต้องมี preflight
ก่อนรัน E2E ที่แก้ข้อมูลจริง ต้องระบุ:
- sample object มาจากไหน
- relation ถูกต้องจริงหรือไม่
- field ที่ใช้มีอยู่จริงใน response หรือไม่

### 2) ให้ reset/setup ก่อน แทนการหวังพึ่ง state เดิม
- ถ้า test fail ได้เพราะ state ค้างจากรอบก่อน ให้ reset ผ่าน API/fixture ก่อนเปิดหน้า
- ห้ามหวังว่า test data จะ “น่าจะว่าง” หรือ “น่าจะเหมือนเดิม”

### 3) assertion ต้องตามข้อมูลจริงหรือ code path ที่ตรวจแล้ว
- ห้าม assert ข้อความ/field จากความเดา
- ถ้าข้อความขึ้นกับ data จริง ต้องอ่าน data จริงก่อนหรืออ่าน code path ที่ใช้ render ให้ชัด

### 4) ตอน test fail ต้องแยก app fail ออกจาก test fail
- ต้องใช้กฎแยก app failure / verify script failure / environment failure เสมอ
- ห้ามสรุปว่า app พังทันที ถ้า preflight ยังไม่ valid หรือ test data เลือกผิดเอง