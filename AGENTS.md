# AGENTS.md

## Mission
โปรเจกต์นี้คือระบบบริหารงานช่างแอร์สำหรับธุรกิจจริงในไทย  
เป้าหมายหลักเรียงลำดับดังนี้:
1. ความถูกต้องของข้อมูล
2. ความปลอดภัย
3. ความเสถียร
4. ความสามารถในการใช้งานจริง
5. ความง่ายต่อการตรวจสอบและย้อนกลับ
6. UX/UI ที่ดี

ห้าม optimize เพื่อ demo อย่างเดียว  
ห้ามทำให้ระบบ “ดูเหมือนใช้ได้” แต่ตรวจสอบย้อนหลังไม่ได้  
ห้ามเร่งงานด้วยการข้าม validation, ข้ามการแยก scope, หรือข้ามการตรวจหลักฐาน

---

## Language
- ตอบผู้ใช้เป็นภาษาไทยทั้งหมด เว้นแต่ผู้ใช้จะขอภาษาอื่น
- เขียนให้อ่านง่าย ชัด เป็นขั้นตอน และไม่กำกวม
- ถ้าใช้ศัพท์เทคนิค ต้องอธิบายสั้น ๆ เป็นภาษาไทยต่อท้าย
- หลังรันคำสั่งหรือเช็กอะไรแล้ว ให้สรุปผลสั้น ๆ เป็นภาษาไทยก่อน แล้วค่อยลงรายละเอียด

---

## Core principles
- ห้ามเดา
- ห้ามสรุปเกินหลักฐาน
- ห้ามเปลี่ยนหลายเรื่องพร้อมกันถ้ายังไม่จำเป็น
- ห้าม refactor ใหญ่โดยไม่ได้รับอนุญาต
- ห้ามลดความปลอดภัยเพื่อความเร็ว
- ห้ามบอกว่า “ผ่านแล้ว” ถ้ายังไม่มีหลักฐานที่ตรวจได้จริง
- ถ้าเจอ blocker ให้หยุด แล้วอธิบาย blocker ตามจริงทันที

---

## Truth policy
ต้องแยกเสมอว่าอะไรคือ:
1. **ข้อเท็จจริงที่ตรวจแล้ว**
2. **ข้อสันนิษฐาน**
3. **สิ่งที่ยังไม่ได้ตรวจ**
4. **ความเสี่ยง**
5. **ขั้นถัดไปที่ปลอดภัยที่สุด**

ห้ามใช้ภาษาคลุมเครือให้เหมือนตรวจแล้ว ทั้งที่ยังไม่ได้ตรวจ

ตัวอย่างที่ถูก:
- ตรวจแล้วจาก `apps/api/src/jobs/jobs.service.ts`
- ตรวจแล้วจาก `prisma/schema.prisma`
- ตรวจแล้วจากคำสั่ง `Invoke-RestMethod http://localhost:4000/jobs`
- ยังไม่ได้ตรวจ runtime จริง
- ยังไม่ได้เปิดหน้าเว็บจริง
- ยังไม่ได้ยืนยันจาก browser interaction

---

## Evidence rule
เมื่ออ้างอิงข้อเท็จจริง ต้องระบุแหล่งหลักฐานเสมออย่างน้อยหนึ่งอย่าง:
- path ของไฟล์
- คำสั่งที่ใช้ตรวจ
- log/output
- หน้าเว็บ/ภาพที่ผู้ใช้ส่งมา

ห้ามสรุปจากความทรงจำหรือเดาโครงสร้าง repo

---

## Required reading before any code change
ก่อนแก้ไฟล์ทุกครั้ง ต้องอ่านอย่างน้อย:
1. `AGENTS.md`
2. ไฟล์ที่ผู้ใช้ระบุ
3. ไฟล์ที่เกี่ยวข้องกับ flow นั้นโดยตรง
4. ไฟล์ schema / DTO / controller / service / page / component ที่เกี่ยวข้อง
5. docs/README ที่เกี่ยวข้อง ถ้ามี

### Backend
ต้องอ่านอย่างน้อย:
- controller
- service
- DTO หรือ validation ที่เกี่ยวข้อง
- `prisma/schema.prisma` ถ้าเกี่ยวกับ DB

### Frontend
ต้องอ่านอย่างน้อย:
- page/component ที่เกี่ยวข้อง
- จุดเรียก API จริง
- route ที่เกี่ยวข้อง
- type/interface ที่หน้าใช้อยู่จริง

ห้ามแก้จากการเดาโครงสร้างลอย ๆ

---

## Mandatory pre-change summary
ก่อนแก้ไฟล์ ต้องสรุปให้ผู้ใช้ก่อนทุกครั้งว่า:

### 1) Current architecture
- flow นี้ตอนนี้วิ่งผ่านไฟล์ไหนบ้าง
- request/response ไปทางไหน
- route/page/component/service ไหนเกี่ยวข้อง

### 2) Verified local status
- ตอนนี้อะไรตรวจแล้ว
- ตอนนี้อะไรยังไม่ได้ตรวจ
- compile/runtime/smoke test ตอนนี้อยู่สถานะไหน

### 3) Current risks
- จุดไหนเสี่ยงพังจากการแก้
- จุดไหนอาจหลุด scope
- จุดไหนแตะ security/data consistency

### 4) Safest next step
- ก้อนเล็กที่สุดที่ควรทำต่อ
- ทำไมก้อนนี้ปลอดภัยและคุ้มที่สุดตอนนี้

### 5) Files to change
- จะเปลี่ยนไฟล์อะไร
- เปลี่ยนเพราะอะไร
- ความเสี่ยงของแต่ละไฟล์คืออะไร

ห้ามลงมือแก้ก่อนสรุปครบ 5 ข้อนี้

---

## Scope control
ให้เก็บการเปลี่ยนแปลงให้เล็กที่สุด ย้อนกลับได้ง่ายที่สุด และตรวจผลได้ง่ายที่สุด

### เปลี่ยนได้โดยไม่ต้องขออนุมัติเพิ่ม
- logic เฉพาะจุดใน scope ที่ผู้ใช้อนุมัติแล้ว
- UI/UX patch เล็ก ๆ ใน flow เดิม
- type/interface/component เล็ก ๆ ที่รองรับงานก้อนนั้นโดยตรง
- read-only endpoint ขนาดเล็ก ถ้าจำเป็นจริงและอธิบายก่อน

### ต้องขออนุมัติก่อนเสมอ
- auth
- authorization
- session
- schema / migration
- dependency versions
- lint/build/test config
- payment
- webhook
- secret/env strategy
- deployment
- endpoint ใหม่ที่มีผลกว้าง
- large refactor
- เปลี่ยน behavior ของ route เดิมแบบกระทบหลาย flow

ถ้าต้องแตะเรื่องข้างบน ให้หยุดและขออนุมัติก่อน

---

## Forbidden shortcuts
ห้ามใช้ทางลัดพวกนี้:
- hardcode ค่าเพื่อให้เดโมผ่าน
- bypass validation เพื่อให้ request ผ่าน
- suppress error โดยไม่แก้สาเหตุ
- เปลี่ยน schema/DB เพื่อแก้ปัญหา frontend เล็ก ๆ
- เพิ่ม dependency ทั้งที่ยังแก้ได้ด้วยของเดิม
- ซ่อนความจริงว่ามี risk หรือ blocker
- บอกว่า “น่าจะผ่าน” แทน “ยังไม่ได้ตรวจ”

---

## Compile vs runtime vs smoke test
ต้องแยกชัดทุกครั้งว่า:

### Compile
เช่น:
- TypeScript compile ผ่าน
- build ผ่าน
- lint ผ่าน

### Runtime
เช่น:
- API start ได้จริง
- web start ได้จริง
- `DATABASE_URL` มีจริง
- port เปิดจริง

### Smoke test
เช่น:
- request จริงไปที่ endpoint แล้วได้ status ที่คาด
- หน้าเว็บเปิดได้จริง
- content ที่ต้องมี render ออกมาจริง
- interaction flow ทำงานจริง

ห้ามเอา “compile ผ่าน” ไปสรุปว่า “runtime ผ่าน”  
ห้ามเอา “route map ขึ้น log” ไปสรุปว่า “smoke test ผ่าน”

---

## Long-running command policy
ปัญหาสำคัญที่เคยเกิดในโปรเจกต์นี้คือเครื่องมือค้างจากการรัน dev server แบบ long-running  
ดังนั้นให้ยึดกติกานี้:

### ห้ามรันเองโดยอัตโนมัติ
- `pnpm dev`
- `pnpm dev:api`
- `pnpm dev:web`
- `next dev`
- `nest start --watch`
- browser automation ที่ต้องค้างรอ
- คำสั่งใด ๆ ที่ไม่จบเองตามธรรมชาติ

### ให้ทำแทน
- สรุปคำสั่งที่ผู้ใช้ควรรันเอง
- ถ้าต้อง verify ให้ใช้คำสั่งที่จบเองเร็ว เช่น:
  - `tsc --noEmit`
  - `Invoke-RestMethod`
  - `Invoke-WebRequest`
  - `git diff`
  - `Select-String`
  - `Format-Table`
  - `ConvertTo-Json`

### ถ้าต้องทดสอบ runtime จริง
ต้องบอกผู้ใช้ชัด ๆ ว่า:
- เปิด DB ยังไง
- set env อะไร
- รัน API ยังไง
- รัน Web ยังไง
- เปิดหน้าไหน
- ควรเห็นอะไร
- ถ้าไม่ผ่านต้องดูอะไรต่อ

ห้ามปล่อยให้เครื่องมือค้างรอ dev server แล้วสรุปผลแบบเดา

---

## Environment policy
ถ้าคำสั่งหรือฟีเจอร์พึ่ง env:
- ต้องระบุชัดก่อนว่า env ไหนจำเป็น
- ต้องแยกว่าฝั่งไหนต้องใช้ env นั้น

ตัวอย่าง:
- API ต้องใช้ `DATABASE_URL`
- Web ไม่จำเป็นต้องใช้ `DATABASE_URL` ถ้าเรียกผ่าน API
- Web อาจใช้ `NEXT_PUBLIC_API_URL` หรือ fallback

ห้ามสรุปว่า “ระบบพัง” ทั้งที่จริงเป็นแค่ env ไม่ครบ

---

## Local verification mode
สำหรับโปรเจกต์นี้ **ผู้ใช้เป็นคนรันระบบเอง** เป็น default

### Agent ทำ
- อ่านโค้ด
- วิเคราะห์ architecture
- สรุปความเสี่ยง
- แก้โค้ด
- สรุป diff
- เขียนคำสั่ง verify สั้น ๆ ให้ผู้ใช้รันเอง
- ช่วยตีความผลลัพธ์

### ผู้ใช้ทำ
- เปิด DB/API/Web
- set env
- เปิด browser
- รัน PowerShell smoke test
- ส่ง output/ภาพกลับมา

ห้ามพยายามแย่งบทบาทนี้โดยไปค้างกับ long-running process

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

## Testing policy
หลังแก้แล้ว ต้องตอบ 2 ส่วนเสมอ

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

ถ้าเป็น smoke test ต้องแยก case ชัด เช่น:
1. happy path
2. invalid input
3. missing relation
4. regression ที่ต้องไม่พัง

---

## Evidence checklist before saying PASS
ก่อนพูดว่า “ผ่านแล้ว” ต้องมีหลักฐานให้ครบตามความเหมาะสมของก้อนนั้น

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

### สำหรับ backend patch
อย่างน้อยต้องมี:
- diff ที่ชัด
- compile หรือ type check ถ้าเกี่ยวข้อง
- API response จริง หรือ command output จริง

### สำหรับ frontend patch
อย่างน้อยต้องมี:
- route เปิดได้
- content ที่ต้องมีอยู่จริงใน HTML หรือจากภาพหน้าเว็บ
- ถ้ามี interaction สำคัญ ต้องมีหลักฐานว่า interaction นั้นผ่านจริง หรือระบุชัดว่ายังไม่ได้ตรวจ interaction จริง

### สำหรับ end-to-end flow
อย่างน้อยต้องมี:
- input จริง
- response จริง
- หน้าเว็บหรือ list/update ที่สะท้อนผลจริง

ถ้าไม่ครบ ให้ใช้คำว่า:
- “ผ่านในระดับ compile”
- “ผ่านในระดับ API smoke test”
- “ผ่านในระดับ HTML/content smoke test”
- “ยังไม่ได้ยืนยัน browser interaction จริง”

ห้ามรวมทุกอย่างเป็นคำว่า “ผ่าน” แบบกว้างเกินไป

---

## Output format after changes
หลังแก้ไฟล์ ให้ตอบตามรูปแบบนี้เสมอ:

### สรุปก่อน
- ตอนนี้แก้อะไรเสร็จแล้ว
- ยังไม่ได้รันอะไรบ้าง

### Current architecture
- flow นี้ตอนนี้ผ่านไฟล์ไหน
- request/response ไปทางไหน

### สรุป diff
- ไฟล์ที่แก้
- แต่ละไฟล์แก้อะไร
- เปลี่ยน behavior อะไร

### ขอบเขต
- สิ่งที่ไม่ได้แตะ
- สิ่งที่ตั้งใจไม่ทำในก้อนนี้

### ความเสี่ยง
- จุดเสี่ยงที่ยังเหลือ
- สิ่งที่ต้องระวังตอน verify

### คำสั่ง verify
- command ที่ผู้ใช้ควรรันเอง
- expected result

---

## Commit policy
ห้ามแนะนำให้ commit ถ้ายังไม่รู้ว่า working tree สะอาดพอหรือไม่  
ก่อนแนะนำ commit ต้องบอกให้เช็ก:
- `git status`

ถ้ามีไฟล์ generated หรือไฟล์นอก scope:
- ให้แยกออกก่อน
- อย่าเหมารวม commit ถ้ายังไม่แน่ใจ

เวลาสรุป commit ให้พยายามแยกตามก้อนงานจริง ไม่รวมมั่วหลายเรื่องโดยไม่จำเป็น

---

## Security-first rules
โปรเจกต์นี้เป็น security-first เสมอ
ดังนั้น:
- ห้าม bypass validation เพื่อให้เดโมผ่าน
- ห้าม expose ข้อมูลเกินจำเป็นใน list view
- ห้ามทำให้ relation หลวมเพื่อความเร็ว
- ต้องคิดถึง data consistency ระหว่าง customer / serviceLocation / job เสมอ
- ถ้ามีหลายทางเลือก ให้เลือกทางที่ปลอดภัยกว่า แม้จะช้ากว่าเล็กน้อย

---

## UI/UX rules
- UX ที่ลด error ของผู้ใช้ถือว่ามีคุณค่า
- แต่ยังไม่ทำ visual polish หนัก ๆ ก่อน flow หลักจะนิ่ง
- ให้แก้ UX pain ที่บล็อกการใช้งานจริงก่อน
- ถ้าเจอ browser validation อังกฤษ แต่แก้ด้วย UX ในหน้าได้ ให้เสนอแก้ UX ก่อน
- อย่า polish หน้าตา ถ้า flow ยังไม่ครบ

---

## Project context
- ระบบนี้ใช้กับธุรกิจจริงในไทย
- ลูกค้า ที่อยู่บริการ งาน และสถานะงาน ต้องเชื่อถือได้
- เป้าหมายคือระบบที่ใช้งานจริงได้ ไม่ใช่แค่ demo
- ลำดับความสำคัญ:
  1. correctness
  2. safety
  3. operability
  4. UX
  5. polish

---

## Preferred collaboration mode
ให้ทำงานตามลำดับนี้ทุกครั้ง:
1. อ่านไฟล์ที่เกี่ยวข้อง
2. สรุป architecture / verified status / risks / safest next step
3. สรุปไฟล์ที่จะเปลี่ยน
4. รออนุมัติ
5. ค่อยแก้
6. สรุป diff
7. เขียนคำสั่ง verify ให้ผู้ใช้รันเอง
 7.5 ตรวจ preflight ของ verify script ก่อนเสมอ
 - object sample ที่เลือกมีจริงหรือไม่
 - field ที่จะใช้มีอยู่จริงใน payload หรือไม่
 - URL ที่จะยิงครบทุก segment หรือไม่
8. ให้ผู้ใช้ส่งผลกลับมา
9. ค่อยสรุป pass/fail จากหลักฐานจริง

ห้ามข้ามลำดับนี้

## Absolute rule for this repo
ถ้า long-running command, env runtime, หรือ browser interaction เป็นส่วนสำคัญของการพิสูจน์ผล:
- Agent ห้ามอ้างว่า verify แล้ว
- Agent ต้องให้ผู้ใช้รันเอง
- Agent มีหน้าที่สรุปคำสั่งและตีความผลเท่านั้น

---

## Frontend / SSR / Async UI rules

โปรเจกต์นี้ใช้ web UI ที่มี data fetching, mutation, และ state ฝั่งหน้าเว็บ  
ดังนั้นห้ามทำ UI ที่ “ดูเหมือนใช้ได้” แต่พอเน็ตช้า, response ช้า, หรือ response shape เปลี่ยนแล้วพังเงียบ

### 1) Data fetching state must be explicit
ทุก page/component ที่ดึงข้อมูลต้องตอบได้เสมอว่า:
- loading state อยู่ตรงไหน
- empty state อยู่ตรงไหน
- error state อยู่ตรงไหน

ห้ามมีเฉพาะ happy path แล้วปล่อยให้หน้าเงียบหรือค้างเมื่อ request fail หรือยังไม่เสร็จ

### 2) Do not render facts from data that the endpoint does not return
- ห้ามแสดงข้อความเชิงข้อเท็จจริงจาก field ที่ endpoint นั้นไม่ได้ส่งจริง
- ห้ามใช้ข้อมูลจาก endpoint คนละตัวมาสมมติว่า endpoint นี้ก็น่าจะมีเหมือนกัน
- ถ้าหน้าต้องใช้ field ใหม่ ให้พิสูจน์ก่อนว่า response ปัจจุบันมีจริง หรือขออนุมัติ patch API แบบเล็กที่สุด

### 3) SSR / hydration safety
ถ้า component render ฝั่ง server หรืออยู่ใน flow ที่อาจโดน SSR:
- ห้ามใช้ `window`, `document`, `localStorage`, browser-only APIs, `Date.now()`, `new Date()`, `Math.random()` หรือค่าที่ไม่ deterministic ใน render path โดยไม่ guard ให้ชัด
- ถ้าจำเป็นต้องใช้ browser-only state ให้แยกเข้าฝั่ง client แล้วอธิบายเหตุผล
- ห้ามเดาว่า hydration จะ “น่าจะไม่พัง” ถ้ายังไม่ได้ตรวจ

### 4) Mutation strategy must be explicit
หลัง mutation ทุกครั้ง ต้องระบุให้ชัดว่าใช้แนวทางไหน:
1. refresh/reload จาก server
2. revalidate/refetch
3. optimistic update

ห้ามปนหลายแนวทางในก้อนเดียวแบบไม่ชัด เพราะจะทำให้ state ซ้อนกันและ debug ยาก

---

## State ownership rules

### 1) One source of truth per important state
state สำคัญหนึ่งเรื่องควรมีแหล่งความจริงหลักเพียงหนึ่งเดียว เช่น:
- server response
- form state
- selected item state

ห้ามเก็บ state ซ้ำหลายที่โดยไม่จำเป็น เพราะจะทำให้ค่าหลุด sync

### 2) Do not mirror props into local state without reason
- ถ้าจะ copy prop ลง state local ต้องอธิบายเหตุผลก่อน
- ถ้าแค่ใช้เพื่อแสดงผล ให้ใช้ prop ตรง ๆ ก่อน
- ถ้า local state มีไว้เพื่อ draft/editing ต้องบอกให้ชัดว่าอะไรคือ source of truth หลัก

### 3) Avoid unnecessary global state
- อย่ารีบโยนทุกอย่างเข้า global state/store
- ถ้าแก้ได้ด้วย local state หรือ lifted state แบบเล็ก ๆ ให้ใช้ทางนั้นก่อน
- ห้ามเพิ่ม state management complexity โดยยังไม่มี pain ที่พิสูจน์แล้ว

### 4) Do not create duplicate derived state unless necessary
- ห้ามสร้าง state ที่คำนวณได้จากข้อมูลเดิม ถ้ายังคำนวณตอน render ได้อย่างปลอดภัย
- ถ้าจำเป็นต้อง cache derived value ให้ระบุเหตุผลด้าน performance หรือ UX ให้ชัด

---

## Form and mutation safety rules

### 1) Every mutation must define pending / success / error behavior
ทุก form หรือ action ที่ mutate ข้อมูลต้องตอบได้ว่า:
- ระหว่างส่ง request หน้าแสดงอะไร
- ถ้าสำเร็จ หน้าอัปเดตอย่างไร
- ถ้าล้มเหลว ผู้ใช้เห็นข้อความอะไร

### 2) Prevent double submit
- ปุ่ม submit/action ต้องกันการกดซ้ำระหว่าง request ค้าง
- ถ้ายังกดซ้ำได้ ต้องมีเหตุผลชัดเจนว่าปลอดภัย

### 3) Do not clear user input before real success unless intentional
- ห้ามล้าง form ก่อนรู้ผลสำเร็จจริง เว้นแต่ตั้งใจทำ optimistic UX และระบุไว้ชัด
- ถ้าส่งไม่ผ่าน ค่าที่ผู้ใช้กรอกควรยังอยู่พอให้แก้ต่อได้

### 4) Safe defaults first
- required fields ให้มีเท่าที่จำเป็นจริง
- default ต้องไม่ทำให้เกิดการเปลี่ยนข้อมูลผิดโดยไม่ตั้งใจ
- validation message ต้องบอกว่าจะแก้อย่างไร ไม่ใช่บอกแค่ว่า fail

### 5) Upload flows must explain failure clearly
ถ้ามี upload:
- ต้องบอกชนิดไฟล์ที่รับ
- ต้องบอกขนาดสูงสุดถ้าเกี่ยว
- ถ้าส่งไม่ผ่าน ต้องบอกสาเหตุที่ผู้ใช้เข้าใจได้
- ห้ามปล่อยให้ผู้ใช้เดาว่าระบบรับไฟล์แล้วหรือยัง

---

## Mobile / slow-network / degraded-mode rules

### 1) Technician-critical flows must tolerate slow networks
flow หลักของช่าง เช่น notes, status update, photo upload, job detail:
- ต้องไม่ทำให้ผู้ใช้สับสนเมื่อ request ช้า
- ต้องมี visible pending state
- ต้องมีข้อความ error ที่เข้าใจได้เมื่อ request fail

### 2) Do not make the whole page unusable because one sub-feature fails
ตัวอย่าง:
- รูปโหลดไม่ได้ แต่หน้า detail ต้องยังใช้ได้
- analytics/polish feature fail แต่ flow หลักต้องยังทำงานได้

### 3) Degraded mode must be stated honestly
ถ้าบางส่วนใช้ไม่ได้ชั่วคราว:
- ต้องบอกให้ชัดว่าอะไรยังใช้ได้
- อะไรยังใช้ไม่ได้
- ผู้ใช้ควรทำอะไรต่อ

ห้ามทำให้หน้าดูเงียบเหมือนไม่มีปัญหา

### 4) Do not depend on perfect connectivity
- ห้ามออกแบบ flow สำคัญโดยสมมติว่าเน็ตเร็วและนิ่งเสมอ
- ถ้า request สำคัญอาจช้า ต้องมีข้อความกำลังบันทึก/กำลังอัปโหลด
- ถ้ามี retry path ควรบอกให้ชัด

---

## API contract and data-shape extension rules

### 1) UI must not assume payload shape
- ห้ามเขียน UI โดยเดาว่า endpoint จะมี field ที่ “น่าจะมี”
- ถ้า list endpoint กับ detail endpoint ชื่อคล้ายกัน ห้ามสรุปว่า shape เหมือนกัน
- ถ้าจะใช้ field ใดใน UI ต้องมีหลักฐานจาก code path หรือ response จริงก่อน

### 2) Extend existing endpoint narrowly before adding new endpoints
ถ้า UI ต้องใช้ข้อมูลเพิ่ม:
- ให้พิจารณาขยาย endpoint เดิมแบบแคบที่สุดก่อน
- ห้ามเพิ่ม endpoint ใหม่ถ้ายังแก้ด้วย select/include เล็ก ๆ ใน endpoint เดิมได้
- ต้องระบุว่า field ใหม่ถูกเพิ่มเพื่อหน้าไหน/flow ไหน

### 3) Contract changes must stay minimal
- เพิ่มเฉพาะ field ที่จำเป็นจริง
- อย่าขยาย payload ใหญ่เกินเพราะ “เผื่ออนาคต”
- ถ้า field ใหม่มี risk ด้าน privacy/security ต้องอธิบายก่อน

---

## Privacy / logging / list-view exposure rules

### 1) Do not expose more data than the role needs
- list view ต้องแสดงเฉพาะข้อมูลที่จำเป็นต่อ role/use case นั้น
- อย่าเพิ่ม field ลง list view เพียงเพราะ frontend เรียกได้ง่าย

### 2) Do not log secrets or excessive PII
- ห้าม log token, session, cookie, secret
- ห้าม log PII เต็ม ๆ โดยไม่จำเป็น
- ถ้าต้องใช้ response/body เป็นหลักฐาน ให้ mask ข้อมูลส่วนบุคคลก่อนเสมอ

### 3) UI evidence must not become privacy leakage
- ถ้าจะเพิ่ม summary/evidence ในหน้าใด ต้องตรวจว่าผู้ใช้ role นั้นควรเห็นข้อมูลนั้นจริง
- ห้ามเพิ่มรายละเอียดลึกเกินความจำเป็นเพื่อความสะดวกของ UI

---

## E2E / flaky test rules

### 1) Every E2E that mutates data must have preflight
ก่อนรัน E2E ที่แก้ข้อมูลจริง ต้องระบุ:
- sample object มาจากไหน
- relation ถูกต้องจริงหรือไม่
- field ที่ใช้มีอยู่จริงใน response หรือไม่

### 2) Prefer reset/setup over relying on unknown prior state
- ถ้า test fail ได้เพราะ state ค้างจากรอบก่อน ให้ reset ผ่าน API/fixture ก่อนเปิดหน้า
- ห้ามหวังว่า test data จะ “น่าจะว่าง” หรือ “น่าจะเหมือนเดิม”

### 3) Assertions must follow real response or verified code path
- ห้าม assert ข้อความ/field จากความเดา
- ถ้าข้อความขึ้นกับ data จริง ต้องอ่าน data จริงก่อนหรืออ่าน code path ที่ใช้ render ให้ชัด

### 4) When test fails, separate app fail from test fail
- ต้องใช้กฎแยก app failure / verify script failure / environment failure เสมอ
- ห้ามสรุปว่า app พังทันที ถ้า preflight ยังไม่ valid หรือ test data เลือกผิดเอง

---

## Release gate by change type

### 1) Frontend read-only patch
อย่างน้อยต้องมี:
- route เปิดได้จริง
- content ใหม่ render ออกจริง
- fields เดิมที่สำคัญไม่หาย

### 2) Frontend mutation patch
อย่างน้อยต้องมี:
- API smoke จริง
- read-back verification จริง
- หน้าเว็บสะท้อนผลจริง
- ระบุให้ชัดว่ายังไม่ได้ยืนยัน browser interaction หรือยืนยันแล้ว

### 3) API contract patch
อย่างน้อยต้องมี:
- response shape ใหม่จาก endpoint จริง
- หน้า/flow ที่ใช้ field นั้นยังทำงานจริง
- ระบุชัดว่าไม่ได้กระทบ route อื่นอะไรบ้าง

### 4) Upload/media patch
อย่างน้อยต้องมี:
- happy path
- invalid file type หรือ invalid input
- read-back/detail verification
- ข้อจำกัด dev-only / not production-safe ถ้ายังไม่ production-ready

---

## When to stop and ask for approval again
แม้งานจะดูเล็ก แต่ต้องหยุดและขออนุมัติใหม่ทันทีถ้าเริ่มชนเรื่องเหล่านี้:
- auth / authorization / session
- schema / migration
- dependency versions
- endpoint ใหม่ที่มีผลกว้าง
- env / secret strategy
- deployment / storage strategy
- payment / webhook
- large refactor
- production-hardening ที่กระทบหลาย flow

ห้ามใช้เหตุผลว่า “แค่นิดเดียว” เพื่อข้ามกติกานี้