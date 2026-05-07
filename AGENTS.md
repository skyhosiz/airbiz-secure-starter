# AGENTS.md

ไฟล์นี้เป็น repo-level operating contract สำหรับ agent ใน repository นี้
ไฟล์นี้เก็บเฉพาะกฎสากลและบอกว่า agent ต้องอ่าน policy module ใดเพิ่มเติม
รายละเอียดของกฎแต่ละโดเมนอยู่ใต้ `docs/agent/`

ก่อนเริ่มทุกงาน agent ต้องอ่านและทำตาม `docs/agent` file ที่เกี่ยวข้องกับงานนั้นเสมอ

## Task Classification Gate

ก่อนแก้ไฟล์ทุกครั้ง ให้ classify งานก่อนว่าเป็นหนึ่งหรือหลายประเภทนี้:

- discovery
- implementation
- bugfix
- refactor
- security
- test-only
- docs-only
- release/hotfix

ก่อน edit ต้องสรุปให้ชัด:

- intended scope
- likely files to change
- risks
- validation plan

ค่าเริ่มต้นคือทำ read-only discovery ก่อน implementation เมื่อ scope หรือ risk ยังไม่ชัด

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
- ห้าม mix unrelated changes
- ห้าม drive-by refactor
- ห้ามลดหรือทำให้อ่อนลง auth, RBAC, branch scope, validation, audit logging, privacy หรือ tests
- ห้ามพิมพ์หรือ commit secrets, env values, tokens, cookies, session values, passwords, hashes, private keys, recovery codes หรือ MFA secrets
- ห้าม commit ถ้า validation ที่เกี่ยวข้องยังไม่ผ่าน
- ห้าม push เว้นแต่ผู้ใช้สั่งชัดเจน
- ห้ามแตะ remote branches เว้นแต่ผู้ใช้สั่งชัดเจน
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
7. สรุป files changed, security/RBAC/privacy impact, validation results และ remaining risks/blockers

ห้ามรัน dev server แบบ long-running เองโดยอัตโนมัติ ค่าเริ่มต้นคือผู้ใช้เป็นคนรัน local runtime และ agent มีหน้าที่ให้คำสั่งกับตีความผลลัพธ์

## Strict Modularization & Safe Refactoring

ใช้กฎนี้เมื่อทำงานกับไฟล์ที่เริ่มใหญ่ อ่านยาก มีหลายหน้าที่ในไฟล์เดียว หรือมีแนวโน้มว่าการแก้จุดหนึ่งจะทำให้ behavior อื่นเสียโดยไม่ตั้งใจ

### Rule 1: Separation of Concerns (SoC)

แยก UI, business logic, data access, validation, formatting, types และ styling ออกจากกันเมื่อการแยกช่วยให้โค้ดอ่านง่ายขึ้นหรือทดสอบ/แก้ไขได้ปลอดภัยขึ้น

- UI component ควรรับข้อมูลและ callbacks ที่ชัดเจน ไม่ควรซ่อน API call หรือ business rule หนัก ๆ ไว้ข้างในโดยไม่จำเป็น
- business logic, formatting, mapping, filtering และ derived state ที่ใช้ซ้ำหรือยาวควรถูกย้ายไป helper/hook/service ที่มี boundary ชัดเจน
- styling ควรอยู่ใน CSS/class pattern ที่สอดคล้องกับระบบเดิม ไม่กระจาย inline style เว้นแต่มีเหตุผลเฉพาะจุด

### Rule 2: The "When to Split" Heuristic

ต้องเสนอการ split ไฟล์เมื่อพบอย่างน้อยหนึ่งข้อเหล่านี้:

- ไฟล์มีหลาย responsibility ชัดเจน เช่น fetch data, transform data, render table, render form และ handle mutation รวมกัน
- ไฟล์ยาวจนแก้เฉพาะจุดได้ยาก หรือ developer ต้อง scroll ไปมาหลายส่วนเพื่อเข้าใจ flow เดียว
- มี component/helper/type ภายในไฟล์ที่มี boundary ชัดและสามารถตั้งชื่อได้ตรง
- มี logic ซ้ำหรือ pattern ซ้ำในหลายหน้า/หลาย feature
- การแก้หนึ่ง behavior ต้องแตะส่วนที่ไม่เกี่ยวข้องเพราะโค้ดพันกัน
- test/verification ทำยากเพราะไม่มีจุดแยกของ input/output ที่ชัดเจน

### Rule 3: The "Leave It Alone" Heuristic

ห้าม split เพียงเพื่อความสวยงาม ถ้าไฟล์ยัง cohesive และการแยกจะเพิ่ม indirection โดยไม่ลดความเสี่ยงจริง

ไม่ควร split เมื่อ:

- ไฟล์สั้น อ่านจากบนลงล่างแล้วเข้าใจ flow ได้ทันที
- logic ใช้เฉพาะที่เดียวและยังไม่มีชื่อ boundary ที่ชัด
- การแยกจะทำให้ต้องเปิดหลายไฟล์เพื่อเข้าใจ behavior ง่าย ๆ
- scope งานเป็น bug fix หรือ UI polish เล็ก และการ split จะเพิ่ม blast radius
- ยังไม่มีหลักฐานว่า pattern นั้นจะถูกใช้ซ้ำ

### Rule 4: Feature-Driven Colocation

จัดกลุ่มไฟล์ตาม feature หรือ route เป็นหลัก ก่อนจัดตาม type

- ไฟล์ที่ใช้เฉพาะ `/customers` ควรอยู่ใกล้ customer feature
- ไฟล์ที่ใช้เฉพาะ `/jobs` ควรอยู่ใกล้ jobs feature
- shared utilities/components ใช้ได้เมื่อมีผู้ใช้จริงมากกว่าหนึ่ง feature หรือมีเหตุผลชัดว่าช่วยลด coupling
- ห้ามย้ายทุกอย่างเข้า shared folder เพียงเพราะเป็น component/helper ถ้ายังเป็น feature-specific

### Rule 5: Reason to Exist (RTE) Declaration

ไฟล์ใหม่ทุกไฟล์ที่สร้างโดย agent ต้องเริ่มด้วย header comment 1-2 ประโยค อธิบายว่าไฟล์นี้ทำอะไร ทำไมต้องมี และ boundary คืออะไร

ตัวอย่าง:

```ts
// RTE: Renders the customer job history table for the customer detail route.
// Boundary: presentation-only; receives already-loaded jobs and must not fetch or mutate data.
```

สำหรับไฟล์เดิม ให้เพิ่ม RTE เฉพาะเมื่อกำลัง refactor หรือแตะไฟล์นั้นอย่างมีนัยสำคัญ และต้องไม่ทำให้ diff บานโดยไม่จำเป็น

### Rule 6: Proactive Architecture Proposal

ถ้าระหว่างอ่านโค้ดพบ missing architectural piece ที่จะทำให้ระบบสะอาดและปลอดภัยขึ้น เช่น shared type, formatter, mapper, hook, feature component หรือ utility ให้เสนอทันทีพร้อมเหตุผลและ file tree ที่ชัดเจน

- ถ้าอยู่ใน scope ที่ผู้ใช้อนุมัติแล้วและเป็นการเปลี่ยนแปลงเล็ก ปลอดภัย และจำเป็นต่อ task สามารถดำเนินการได้
- ถ้าเป็น refactor ใหม่ เพิ่มไฟล์หลายไฟล์ หรือเปลี่ยน boundary สำคัญ ต้องหยุดและขออนุมัติก่อน
- ทุก proposal ต้องระบุ zero-breakage plan, files to change, risks และ validation
