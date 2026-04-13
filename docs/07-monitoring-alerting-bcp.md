# Monitoring, Alerting, and Business Continuity Plan

เอกสารนี้ระบุว่าเมื่อเกิดปัญหา ระบบยังต้องใช้งานอย่างไร แจ้งใคร เมื่อไร และแก้อย่างไรโดยไม่งม

---

## 1) เป้าหมาย
- รู้ปัญหาให้เร็วกว่าที่ลูกค้าจะต้องแจ้ง
- แยกให้ออกว่าอะไรคือ incident จริง อะไรคือ warning
- มี action path ที่ชัดเจนสำหรับแต่ละอาการ
- ลด downtime และลดข้อมูลสูญหาย

---

## 2) เครื่องมือแนะนำ
- **Sentry** — error tracking, performance, release health
- **Uptime Kuma** — health check และ uptime monitor
- **PostHog** — product analytics และ usage trends
- **Grafana + Prometheus** หรือ managed metrics ใน phase ถัดไป — system metrics
- **Cloudflare** — edge protection, rate limiting, WAF, availability layer
- **Better Stack / PagerDuty / Opsgenie** (เลือกตามงบ) — alert routing / on-call

สำหรับ phase แรก ใช้ขั้นต่ำ:
- Sentry
- Uptime Kuma
- Cloudflare
- Email/LINE alert for admin

---

## 3) สิ่งที่ต้อง monitor

### 3.1 Application health
- API `/health` status
- web availability
- error rate
- p95 latency
- auth failure rate

### 3.2 Business flow health
- จำนวนงานที่สร้างต่อวัน
- จำนวนงานที่ค้างเกิน SLA
- จำนวน notification pending/fail
- invoice ที่ออกแล้วแต่ยัง unpaid เกิน threshold

### 3.3 Security signals
- login fail spike
- access denied spike
- webhook signature fail
- suspicious upload attempts
- unusual export attempts
- rate limit blocks spike

### 3.4 Infrastructure signals
- database CPU / connections
- disk/storage usage
- memory pressure
- backup success/failure
- queue backlog

---

## 4) Incident severity

### SEV-1
ระบบหลักใช้ไม่ได้ หรือเสี่ยงข้อมูลรั่ว
ตัวอย่าง:
- login ใช้ไม่ได้ทั้งระบบ
- database down
- data exposure
- unauthorized access confirmed

**Response target:** เริ่มตอบสนองทันที

### SEV-2
ฟังก์ชันสำคัญบางส่วนใช้ไม่ได้ แต่ยังมีทางทำงานต่อ
ตัวอย่าง:
- LINE notification ส่งไม่ได้
- upload รูปมีปัญหา
- invoice ออกไม่ได้บางเคส

**Response target:** เริ่มตอบสนองภายใน 15–30 นาที

### SEV-3
กระทบบางกลุ่มผู้ใช้หรือเป็น degradation
ตัวอย่าง:
- dashboard ช้า
- analytics delay
- report generation fail

**Response target:** แก้ภายในวันทำการหรือ window ถัดไป

### SEV-4
warning / improvement / noise ที่ยังไม่กระทบงานหลัก

---

## 5) Alert routing

### 5.1 ช่องทางแจ้ง
- Email admin
- LINE alert group สำหรับเจ้าของ/แอดมิน
- Optional: phone escalation สำหรับ SEV-1

### 5.2 ใครรับ alert
- owner: SEV-1, SEV-2 ฝั่งธุรกิจ
- admin/tech lead: SEV-1 ถึง SEV-3 ฝั่งระบบ
- accountant/dispatcher: เฉพาะ alert ที่กระทบงานของตน

---

## 6) Fallback / degraded mode

### 6.1 ถ้า LINE ล่ม
- ระบบยังสร้างงานได้ปกติ
- เก็บ notification เป็น pending
- dashboard ต้องมี banner ว่าแจ้งเตือนยังไม่ถูกส่ง
- ให้ staff โทร/ส่ง SMS เองชั่วคราวถ้างานเร่งด่วน

### 6.2 ถ้า upload รูปมีปัญหา
- ปิด feature upload ชั่วคราว
- technician ปิดงานได้พร้อม note ว่ารูปค้าง sync
- ให้ระบบ retry เมื่อ storage กลับมา

### 6.3 ถ้า analytics ล่ม
- ระบบงานหลักยังต้องใช้ได้
- ปิด dashboard ขั้นสูงชั่วคราวได้

### 6.4 ถ้า database primary มีปัญหา
- มี restore/rollback path
- ระหว่างนั้นต้องมีประกาศ maintenance ชัดเจน

---

## 7) Announcements and status communication

ระบบควรมีอย่างน้อย 2 วิธีประกาศ:
1. in-app banner
2. admin LINE/email announcement template

ข้อความประกาศต้องมี:
- อะไรมีปัญหา
- กระทบใครบ้าง
- ฟังก์ชันไหนยังใช้ได้
- สิ่งที่ควรทำระหว่างรอแก้
- เวลาที่อัปเดตล่าสุด

---

## 8) Early warning rules

ควรตั้ง alert เมื่อเกิดอย่างใดอย่างหนึ่ง:
- 5xx เกิน threshold ต่อ 5 นาที
- login fail สูงกว่าค่าเฉลี่ยมากผิดปกติ
- webhook signature fail ต่อเนื่อง
- queue backlog โตเร็วผิดปกติ
- backup ไม่สำเร็จ
- storage usage เกิน 80%
- database connections ใกล้เต็ม
- p95 latency พุ่งต่อเนื่อง

---

## 9) Backup and restore policy

### 9.1 Minimum baseline
- daily automated backup
- retention อย่างน้อย 14–30 วันตามงบ
- restore drill เป็นรอบ
- เก็บ backup แยกจาก production account/zone เมื่อทำได้

### 9.2 Restore priorities
1. customer and job records
2. invoice/payment states
3. audit logs
4. media files
5. analytics/event history

---

## 10) Post-incident review

หลัง incident ทุกครั้ง ต้องตอบคำถามนี้:
- อะไรเกิดขึ้นจริง
- รู้ช้าหรือเร็วแค่ไหน
- อะไรช่วยให้เจอปัญหา
- อะไรทำให้แก้ช้า
- ต้องเพิ่ม monitor/alert/runbook ตรงไหน
- จะกันไม่ให้เกิดซ้ำอย่างไร
