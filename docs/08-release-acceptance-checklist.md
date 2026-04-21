# Release Acceptance Checklist

ใช้ checklist นี้ก่อนปล่อย feature, ก่อนขึ้น staging และก่อนขึ้น production

---

## A. ความถูกต้องทางธุรกิจ
- [ ] ฟีเจอร์นี้แก้ pain point ที่ยืนยันแล้ว
- [ ] มี owner ของ requirement ชัดเจน
- [ ] มี test cases ตาม workflow จริง
- [ ] มีข้อความ/คำศัพท์ที่ผู้ใช้จริงเข้าใจ

## B. ความปลอดภัย
- [ ] endpoint ใหม่มี authentication
- [ ] endpoint ใหม่มี authorization
- [ ] input validation ครบ
- [ ] ไม่มี secret hard-coded
- [ ] ไม่ log token/secret/PII เกินจำเป็น
- [ ] file upload ผ่าน whitelist และเก็บ private
- [ ] action สำคัญมี audit log
- [ ] dependency risk ถูกตรวจแล้ว

## C. ความถูกต้องของข้อมูล
- [ ] schema change review แล้ว
- [ ] migration มี rollback plan หรือ recovery path
- [ ] fields สำคัญไม่ปล่อย null โดยไม่ตั้งใจ
- [ ] index รองรับ query หลัก
- [ ] soft delete / archive policy ถูกต้อง

## D. UX และ usability
- [ ] mobile flow ใช้งานได้จริง
- [ ] form validation อธิบายเข้าใจง่าย
- [ ] loading / empty / error state ครบ
- [ ] ปุ่ม/ข้อความสำคัญมองเห็นชัด
- [ ] งานหลักของ role นั้นทำได้เร็ว

## E. Reliability และ operations
- [ ] health check ยังผ่าน
- [ ] monitoring สำหรับฟีเจอร์นี้พร้อม
- [ ] alert ที่เกี่ยวข้องพร้อมและมีคนรับผิดชอบ
- [ ] fallback path มี
- [ ] backup/restore ไม่ได้รับผลกระทบโดยไม่ตั้งใจ

## F. Performance
- [ ] query หนักได้รับการทดสอบ
- [ ] หน้าใช้งานหลักไม่ช้าผิดปกติบนมือถือ
- [ ] ไม่มี N+1 query ที่ชัดเจน
- [ ] asset/ภาพถูก optimize

## G. รองรับหลายอุปกรณ์
- [ ] iPhone/Android responsive ผ่าน
- [ ] iPad/tablet layout ผ่าน
- [ ] desktop browser หลักผ่าน
- [ ] form กรอกง่ายบน touch device

## H. ความพร้อมก่อน deploy
- [ ] release note พร้อม
- [ ] rollback plan พร้อม
- [ ] env vars ครบและถูกต้อง
- [ ] staging test ผ่าน
- [ ] owner/admin รับรู้การเปลี่ยนแปลงที่จะ deploy

## I. Verification หลัง release
- [ ] login flow ผ่าน
- [ ] create job flow ผ่าน
- [ ] assign technician flow ผ่าน
- [ ] invoice/payment flow ผ่านตาม scope release
- [ ] error rate และ latency อยู่ในเกณฑ์
- [ ] ไม่มี alert สำคัญค้างหลัง deploy

---

## Stop-ship criteria
ถ้าข้อใดข้อหนึ่งเป็นจริง ห้ามปล่อย:
- มีช่องโหว่ critical/high ที่กระทบ production
- authorization ยังไม่ครบ
- backup/recovery path ไม่ชัด
- migration เสี่ยงแต่ยังไม่ review
- ฟีเจอร์ยังทำให้ workflow หลักพัง
- ไม่มี owner รับผิดชอบ incident หลังปล่อย
