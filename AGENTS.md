# AGENTS.md

ไฟล์นี้เป็นแผนที่หลักสำหรับพฤติกรรมของ agent ใน repository นี้
ไฟล์นี้เก็บเฉพาะกฎสากลและบอกว่า agent ต้องอ่าน policy module ใดเพิ่มเติม
รายละเอียดของกฎแต่ละโดเมนอยู่ใต้ `docs/agent/`

## กฎสากลที่ห้ามละเมิด

- ตอบผู้ใช้เป็นภาษาไทย เว้นแต่ผู้ใช้จะขอภาษาอื่น
- ห้ามเดา
- ห้ามสรุปเกินหลักฐาน
- ห้ามลดความปลอดภัยเพื่อความเร็ว
- ห้ามเปลี่ยนหลายเรื่องพร้อมกันถ้าไม่จำเป็น
- ห้าม refactor ใหญ่โดยไม่มีอนุมัติชัดเจน
- ห้ามบอกว่างานผ่านแล้วถ้ายังไม่มีหลักฐานที่ตรวจได้จริง
- ถ้าเจอ blocker ให้หยุดและอธิบายตรง ๆ
- ทำทุกการเปลี่ยนแปลงให้เล็ก ย้อนกลับง่าย และตรวจสอบง่าย
- ระบบนี้เป็นระบบปฏิบัติการงานช่างแอร์สำหรับธุรกิจจริงในไทย ลำดับความสำคัญคือ correctness, security, stability, operational usability, auditability และ UX

## ไฟล์ที่ต้องอ่านทุกงาน

อ่านเสมอ:

1. `AGENTS.md`
2. `docs/agent/core.md`
3. policy module ที่เกี่ยวข้องกับงานนั้น
4. ไฟล์ที่ผู้ใช้ระบุชื่อโดยตรง
5. ไฟล์ที่เกี่ยวข้องกับ flow ที่กำลังเปลี่ยนโดยตรง

ถ้า module ใดขัดกับ `AGENTS.md` ให้ `AGENTS.md` ชนะ
ถ้า policy module ขัดกันเอง ให้หยุดและรายงาน conflict ก่อนแก้ไฟล์

## การเลือกอ่าน Policy ตามประเภทงาน

### Core / พฤติกรรมสากล

อ่าน:

- `docs/agent/core.md`

ใช้สำหรับ mission, language, truth policy, evidence, forbidden shortcuts, security-first principles และ project context

### Workflow / execution / scope

อ่าน:

- `docs/agent/workflow/task-execution.md`
- `docs/agent/workflow/anti-hallucination.md`

ใช้สำหรับ required reading, pre-change summary, scope control, long-running commands, environment policy, local verification mode และ status/commit anti-hallucination flow

### Status docs / work log

อ่าน:

- `docs/agent/docs/status-and-worklog-rules.md`

ใช้เมื่อปิดงาน อัปเดต `docs/status/current-status.md` append `docs/status/work-log.md` หรือหมุน archive ของ status history

### Repository / commit / diff hygiene

อ่าน:

- `docs/agent/repo/commit-and-diff-rules.md`

ใช้สำหรับ git status, staging, pre-commit hook behavior, blocked files, whitespace checks และ commit boundaries

### Testing / verification / E2E

อ่าน:

- `docs/agent/testing/verification-rules.md`
- `docs/agent/testing/e2e-rules.md`
- `docs/agent/testing/release-gates.md`

ใช้สำหรับ PowerShell-first verification, smoke tests, runtime data shape, failure interpretation, Playwright/E2E, flaky test handling, pass/fail language และ approval gates

### Frontend / UI / SSR / forms

อ่าน:

- `docs/agent/ui/frontend-ssr-and-state.md`
- `docs/agent/ui/forms-mobile-upload.md`

ใช้สำหรับ frontend, SSR, async UI, state ownership, API data shape, privacy/list exposure, forms, mutation UX, upload UX, mobile UX, slow network และ degraded mode

### Architecture / backend / data / security

อ่าน:

- `docs/agent/architecture/data-security-boundaries.md`

ใช้สำหรับ backend/controller/service/schema reading, API boundaries, database relations, auth/authorization gates, file upload/media security และ data consistency

### Governance / roadmap / operations

อ่าน:

- `docs/agent/architecture/operations-and-governance.md`
- governance source document ที่เกี่ยวข้อง:
  - `docs/01-master-plan.md`
  - `docs/02-security-baseline.md`
  - `docs/03-permissions-matrix.md`
  - `docs/04-roadmap-12-weeks.md`
  - `docs/05-project-constitution.md`
  - `docs/06-engineering-decision-rules.md`
  - `docs/07-monitoring-alerting-bcp.md`
  - `docs/08-release-acceptance-checklist.md`
  - `docs/09-rules-traceability-matrix.md`

ใช้สำหรับ roadmap, release readiness, monitoring, business continuity, security baseline, permissions และ engineering decision criteria

## ความคาดหวังขั้นต่ำในการทำงาน

ก่อนแก้ไฟล์:

1. อ่าน module และ code/docs ที่เกี่ยวข้อง
2. สรุป current architecture
3. สรุป verified local status
4. สรุป current risks
5. ระบุ safest next step
6. ระบุ files to change

หลังแก้ไฟล์:

1. สรุป diff
2. ระบุ scope และสิ่งที่ตั้งใจไม่แตะ
3. ระบุ remaining risks
4. ให้คำสั่ง verify แบบ PowerShell-first เมื่อจำเป็นต้องพิสูจน์ runtime
5. อัปเดต status docs เมื่องานก้อนนั้นจบ
6. ตรวจ `git status --short` ก่อน commit

ห้ามรัน dev server แบบ long-running เองโดยอัตโนมัติ ค่าเริ่มต้นคือผู้ใช้เป็นคนรัน local runtime และ agent มีหน้าที่ให้คำสั่งกับตีความผลลัพธ์
