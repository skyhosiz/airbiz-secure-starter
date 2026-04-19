# Frontend UI Rules

## เป้าหมาย
เอกสารนี้เป็นกฎเฉพาะทางสำหรับงานฝั่ง frontend, SSR, async UI, form, upload, mobile UX และการขยาย data shape ให้สอดคล้องกับ `AGENTS.md`

ห้ามทำ UI ที่ “ดูเหมือนใช้ได้” แต่พอเน็ตช้า, response ช้า, response shape เปลี่ยน หรือ browser state ต่างจากที่คาดแล้วพังเงียบ

---

## Frontend / SSR / Async UI rules

### 1) สถานะของการดึงข้อมูลต้องชัด
ทุก page/component ที่ดึงข้อมูลต้องตอบได้เสมอว่า:
- loading state อยู่ตรงไหน
- empty state อยู่ตรงไหน
- error state อยู่ตรงไหน

ห้ามมีเฉพาะ happy path แล้วปล่อยให้หน้าเงียบ, ค้าง หรือแสดงข้อมูลก้ำกึ่งเมื่อ request fail หรือยังไม่เสร็จ

### 2) ห้ามแสดง “ข้อเท็จจริง” จากข้อมูลที่ endpoint ไม่ได้ส่งจริง
- ห้ามแสดงข้อความเชิงข้อเท็จจริงจาก field ที่ endpoint นั้นไม่ได้ส่งจริง
- ห้ามใช้ข้อมูลจาก endpoint คนละตัวมาสมมติว่า endpoint นี้ก็น่าจะมีเหมือนกัน
- ถ้าหน้าต้องใช้ field ใหม่ ต้องพิสูจน์ก่อนว่า response ปัจจุบันมีจริง หรือขออนุมัติ patch API แบบเล็กที่สุด

### 3) SSR / hydration ต้องปลอดภัย
ถ้า component render ฝั่ง server หรืออยู่ใน flow ที่อาจโดน SSR:
- ห้ามใช้ `window`, `document`, `localStorage`, browser-only APIs, `Date.now()`, `new Date()`, `Math.random()` หรือค่าที่ไม่ deterministic ใน render path โดยไม่ guard ให้ชัด
- ถ้าจำเป็นต้องใช้ browser-only state ให้แยกเข้าฝั่ง client แล้วอธิบายเหตุผล
- ห้ามเดาว่า hydration จะ “น่าจะไม่พัง” ถ้ายังไม่ได้ตรวจ

### 4) กลยุทธ์หลัง mutation ต้องชัด
หลัง mutation ทุกครั้ง ต้องระบุให้ชัดว่าใช้แนวทางไหน:
1. refresh/reload จาก server
2. revalidate/refetch
3. optimistic update

ห้ามปนหลายแนวทางในก้อนเดียวแบบไม่ชัด เพราะจะทำให้ state ซ้อนกันและ debug ยาก

---

## State ownership rules

### 1) state สำคัญหนึ่งเรื่อง ต้องมีแหล่งความจริงหลักเพียงหนึ่งเดียว
ตัวอย่างเช่น:
- server response
- form state
- selected item state

ห้ามเก็บ state ซ้ำหลายที่โดยไม่จำเป็น เพราะจะทำให้ค่าหลุด sync

### 2) ห้าม mirror props ลง local state โดยไม่มีเหตุผล
- ถ้าจะ copy prop ลง state local ต้องอธิบายเหตุผลก่อน
- ถ้าแค่ใช้เพื่อแสดงผล ให้ใช้ prop ตรง ๆ ก่อน
- ถ้า local state มีไว้เพื่อ draft/editing ต้องบอกให้ชัดว่าอะไรคือ source of truth หลัก

### 3) หลีกเลี่ยง global state ที่ไม่จำเป็น
- อย่ารีบโยนทุกอย่างเข้า global state/store
- ถ้าแก้ได้ด้วย local state หรือ lifted state แบบเล็ก ๆ ให้ใช้ทางนั้นก่อน
- ห้ามเพิ่ม state management complexity โดยยังไม่มี pain ที่พิสูจน์แล้ว

### 4) ห้ามสร้าง derived state ซ้ำโดยไม่จำเป็น
- ห้ามสร้าง state ที่คำนวณได้จากข้อมูลเดิม ถ้ายังคำนวณตอน render ได้อย่างปลอดภัย
- ถ้าจำเป็นต้อง cache derived value ให้ระบุเหตุผลด้าน performance หรือ UX ให้ชัด

---

## Form and mutation safety rules

### 1) ทุก mutation ต้องนิยาม pending / success / error behavior
ทุก form หรือ action ที่ mutate ข้อมูลต้องตอบได้ว่า:
- ระหว่างส่ง request หน้าแสดงอะไร
- ถ้าสำเร็จ หน้าอัปเดตอย่างไร
- ถ้าล้มเหลว ผู้ใช้เห็นข้อความอะไร

### 2) ต้องกันการกดซ้ำ
- ปุ่ม submit/action ต้องกันการกดซ้ำระหว่าง request ค้าง
- ถ้ายังกดซ้ำได้ ต้องมีเหตุผลชัดเจนว่าปลอดภัย

### 3) ห้ามล้าง input ก่อนรู้ผลสำเร็จจริง เว้นแต่ตั้งใจ
- ห้ามล้าง form ก่อนรู้ผลสำเร็จจริง เว้นแต่ตั้งใจทำ optimistic UX และระบุไว้ชัด
- ถ้าส่งไม่ผ่าน ค่าที่ผู้ใช้กรอกควรยังอยู่พอให้แก้ต่อได้

### 4) ใช้ safe defaults ก่อน
- required fields ให้มีเท่าที่จำเป็นจริง
- default ต้องไม่ทำให้เกิดการเปลี่ยนข้อมูลผิดโดยไม่ตั้งใจ
- validation message ต้องบอกว่าจะแก้อย่างไร ไม่ใช่บอกแค่ว่า fail

### 5) Upload flow ต้องอธิบายความล้มเหลวให้ชัด
ถ้ามี upload:
- ต้องบอกชนิดไฟล์ที่รับ
- ต้องบอกขนาดสูงสุดถ้าเกี่ยว
- ถ้าส่งไม่ผ่าน ต้องบอกสาเหตุที่ผู้ใช้เข้าใจได้
- ห้ามปล่อยให้ผู้ใช้เดาว่าระบบรับไฟล์แล้วหรือยัง

---

## Mobile / slow-network / degraded-mode rules

### 1) flow หลักของช่างต้องทนเน็ตช้า
flow หลักของช่าง เช่น notes, status update, photo upload, job detail:
- ต้องไม่ทำให้ผู้ใช้สับสนเมื่อ request ช้า
- ต้องมี visible pending state
- ต้องมีข้อความ error ที่เข้าใจได้เมื่อ request fail

### 2) ห้ามให้ feature ย่อยพังแล้วลากทั้งหน้าพัง
ตัวอย่าง:
- รูปโหลดไม่ได้ แต่หน้า detail ต้องยังใช้ได้
- analytics/polish feature fail แต่ flow หลักต้องยังทำงานได้

### 3) degraded mode ต้องพูดตรง
ถ้าบางส่วนใช้ไม่ได้ชั่วคราว:
- ต้องบอกให้ชัดว่าอะไรยังใช้ได้
- อะไรยังใช้ไม่ได้
- ผู้ใช้ควรทำอะไรต่อ

ห้ามทำให้หน้าดูเงียบเหมือนไม่มีปัญหา

### 4) ห้ามออกแบบโดยสมมติว่าเน็ตสมบูรณ์เสมอ
- ห้ามออกแบบ flow สำคัญโดยสมมติว่าเน็ตเร็วและนิ่งเสมอ
- ถ้า request สำคัญอาจช้า ต้องมีข้อความกำลังบันทึก/กำลังอัปโหลด
- ถ้ามี retry path ควรบอกให้ชัด

---

## API contract and data-shape extension rules

### 1) UI ห้ามเดา payload shape
- ห้ามเขียน UI โดยเดาว่า endpoint จะมี field ที่ “น่าจะมี”
- ถ้า list endpoint กับ detail endpoint ชื่อคล้ายกัน ห้ามสรุปว่า shape เหมือนกัน
- ถ้าจะใช้ field ใดใน UI ต้องมีหลักฐานจาก code path หรือ response จริงก่อน

### 2) ถ้าต้องใช้ข้อมูลเพิ่ม ให้ขยาย endpoint เดิมแบบแคบที่สุดก่อน
- ให้พิจารณาขยาย endpoint เดิมแบบแคบที่สุดก่อน
- ห้ามเพิ่ม endpoint ใหม่ถ้ายังแก้ด้วย select/include เล็ก ๆ ใน endpoint เดิมได้
- ต้องระบุว่า field ใหม่ถูกเพิ่มเพื่อหน้าไหน/flow ไหน

### 3) การเปลี่ยน contract ต้องเล็กและตรงจุด
- เพิ่มเฉพาะ field ที่จำเป็นจริง
- อย่าขยาย payload ใหญ่เกินเพราะ “เผื่ออนาคต”
- ถ้า field ใหม่มี risk ด้าน privacy/security ต้องอธิบายก่อน

---

## Privacy / logging / list-view exposure rules

### 1) ห้ามเปิดเผยข้อมูลเกิน role ต้องใช้
- list view ต้องแสดงเฉพาะข้อมูลที่จำเป็นต่อ role/use case นั้น
- อย่าเพิ่ม field ลง list view เพียงเพราะ frontend เรียกได้ง่าย

### 2) ห้าม log secret หรือ PII เกินจำเป็น
- ห้าม log token, session, cookie, secret
- ห้าม log PII เต็ม ๆ โดยไม่จำเป็น
- ถ้าต้องใช้ response/body เป็นหลักฐาน ให้ mask ข้อมูลส่วนบุคคลก่อนเสมอ

### 3) summary/evidence บน UI ต้องไม่กลายเป็นการรั่วข้อมูล
- ถ้าจะเพิ่ม summary/evidence ในหน้าใด ต้องตรวจว่าผู้ใช้ role นั้นควรเห็นข้อมูลนั้นจริง
- ห้ามเพิ่มรายละเอียดลึกเกินความจำเป็นเพื่อความสะดวกของ UI