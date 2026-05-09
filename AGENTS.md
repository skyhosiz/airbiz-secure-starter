# AGENTS.md

ไฟล์นี้เป็น repo-level operating contract สำหรับ agent ใน repository นี้
เก็บเฉพาะกฎสากลและทำหน้าที่ route ไปยัง policy module ใต้ `docs/agent/`

ก่อนเริ่มทุกงาน agent ต้องอ่าน `AGENTS.md`, `docs/agent/core.md`, policy module ที่เกี่ยวข้อง, ไฟล์ที่ผู้ใช้ระบุโดยตรง และไฟล์ code/docs ที่เกี่ยวข้องกับ flow ที่กำลังเปลี่ยน

ถ้า module ใดขัดกับ `AGENTS.md` ให้ `AGENTS.md` ชนะ
ถ้า policy module ขัดกันเอง ให้หยุดและรายงาน conflict ก่อนแก้ไฟล์

## Task Classification Gate

ก่อนแก้ไฟล์ ให้ classify งานก่อนว่าเป็นหนึ่งหรือหลายประเภทนี้:

- discovery
- implementation
- bugfix
- refactor
- security
- test-only
- docs-only
- release/hotfix

ก่อน edit ต้องสรุป:

- intended scope
- likely files to change
- risks
- validation plan

ค่าเริ่มต้นคือทำ read-only discovery ก่อน implementation เมื่อ scope หรือ risk ยังไม่ชัด

## Hard Rules

- PR descriptions must be written in plain human language. Every section must be understandable to someone who does not write code. Explain what changed, why it matters, and what was NOT touched.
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
- ห้ามรัน dev server หรือ long-running runtime เองโดยอัตโนมัติ ให้ผู้ใช้รัน local runtime เมื่อจำเป็น

## Policy Map

### Core

อ่าน:

- `docs/agent/core.md`

ใช้สำหรับ mission, language, truth policy, evidence, forbidden shortcuts, security-first principles และ project context

### Workflow / Scope

อ่าน:

- `docs/agent/workflow/task-execution.md`
- `docs/agent/workflow/anti-hallucination.md`

ใช้สำหรับ required reading, pre-change summary, scope control, local verification mode, environment policy และ status/commit anti-hallucination flow

### Status Docs

อ่าน:

- `docs/agent/docs/status-and-worklog-rules.md`

ใช้เมื่ออัปเดต `docs/status/current-status.md`, append `docs/status/work-log.md`, หรือ archive status history

### Repo / Commit Hygiene

อ่าน:

- `docs/agent/repo/commit-and-diff-rules.md`

ใช้สำหรับ git status, staging, pre-commit hook behavior, blocked files, whitespace checks และ commit boundaries

### Testing / Verification

อ่าน:

- `docs/agent/testing/verification-rules.md`
- `docs/agent/testing/e2e-rules.md`
- `docs/agent/testing/release-gates.md`

ใช้สำหรับ PowerShell-first verification, smoke tests, E2E, skipped-test interpretation, pass/fail language และ approval gates

### Frontend / UI

อ่าน:

- `docs/agent/ui/frontend-ssr-and-state.md`
- `docs/agent/ui/forms-mobile-upload.md`

ใช้สำหรับ frontend, SSR, async UI, forms, mutation UX, privacy/list exposure, mobile UX และ degraded mode

### Architecture / Backend / Security

อ่าน:

- `docs/agent/architecture/data-security-boundaries.md`

ใช้สำหรับ backend/controller/service/schema reading, API boundaries, database relations, auth/authorization gates และ data consistency

### Context Budget / Refactor Hygiene

อ่าน:

- `docs/agent/context-budget-rules.md`

ใช้สำหรับ AGENTS/docs/status bloat, archive strategy, E2E/source size warnings, and deciding when new files/folders or extraction PRs are justified

### Governance / Roadmap

อ่าน:

- `docs/agent/architecture/operations-and-governance.md`
- governance source documents `docs/01-*` through `docs/09-*` when the task touches roadmap, permissions, security baseline, monitoring, release acceptance, or decision rules

## Minimum Work Loop

ก่อนแก้ไฟล์: อ่าน context, สรุป current architecture, verified local status, risks, safest next step และ files to change

หลังแก้ไฟล์: สรุป diff, scope, remaining risks, validation results, status docs update, `git status --short`, security/RBAC/privacy impact และ blockers

ระบบนี้เป็นระบบปฏิบัติการงานช่างแอร์สำหรับธุรกิจจริงในไทย ลำดับความสำคัญคือ correctness, security, stability, operational usability, auditability และ UX
