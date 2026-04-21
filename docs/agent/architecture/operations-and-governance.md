# Operations and Governance Rules

ใช้ไฟล์นี้สำหรับ roadmap, release readiness, monitoring, business continuity, security baseline, permissions และ engineering decision criteria
`AGENTS.md` ยังเป็น entry point หลักที่เป็น canonical

## Governance Sources

เมื่อทำงานด้าน governance ให้อ่าน source document ที่เกี่ยวข้อง:

- `docs/01-master-plan.md`
- `docs/02-security-baseline.md`
- `docs/03-permissions-matrix.md`
- `docs/04-roadmap-12-weeks.md`
- `docs/05-project-constitution.md`
- `docs/06-engineering-decision-rules.md`
- `docs/07-monitoring-alerting-bcp.md`
- `docs/08-release-acceptance-checklist.md`
- `docs/09-rules-traceability-matrix.md`

## Governance Rules

- ห้ามบอกว่า production-ready ถ้ายังไม่ผ่าน release acceptance checklist
- security baseline ต้องมาก่อน convenience
- permission matrix ต้องเป็นฐานคิดก่อนแตะ auth/authorization
- monitoring, alerting, backup และ restore path เป็นส่วนหนึ่งของ readiness ไม่ใช่งานเสริม
- ถ้ามีการเปลี่ยน decision rule หรือ roadmap ต้อง update reference ที่เกี่ยวข้องให้สอดคล้องกัน

## Scope

- งาน governance/docs ต้องไม่แตะ runtime code เว้นแต่ user ระบุชัด
- ถ้างาน governance พบ product risk ให้รายงานเป็น risk หรือ next step ไม่ใช่แก้ feature code ทันที
