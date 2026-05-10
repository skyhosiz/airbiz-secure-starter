# Airbiz Service OS

Airbiz Service OS คือ MVP/internal business tool สำหรับธุรกิจบริการแอร์ในไทยที่ต้องการจัดการลูกค้า งานช่าง ใบแจ้งหนี้ หลักฐานการชำระเงิน และ reminder preview ใน flow เดียวกัน โปรเจกต์นี้ไม่ใช่ production-ready SaaS สำเร็จรูป แต่เป็น product core ที่พร้อมใช้เป็น demo/internal MVP และยังคงรักษาแนวทาง security-first, branch-scoped access และ E2E validation discipline อย่างชัดเจน

## เหมาะกับใคร

- ธุรกิจติดตั้ง ล้าง ซ่อม หรือบำรุงรักษาแอร์ที่มีหลายสาขาหรือทีมช่างหลายบทบาท
- ทีมที่ต้องแยกงานระหว่าง owner/admin/dispatcher/technician/accountant
- ทีมที่รับเงินผ่าน PromptPay หรือโอนธนาคาร และต้องตรวจสลิปด้วย staff ก่อนปิดยอด
- ผู้ที่ต้องการตัวอย่างระบบ service operations ที่ออกแบบสำหรับ workflow ไทย ไม่ใช่ generic CRM

## Current Product Flow

flow หลักที่มีใน repo ตอนนี้:

```text
customer / service location / aircon unit
-> job management
-> technician assignment / job detail
-> invoice creation from job detail
-> Thai payment instructions
-> real payment slip upload
-> protected staff slip viewing
-> manual staff verification or rejection
-> invoice paid state after verification
-> LINE reminder dry-run preview
```

## Available Features

- session-based authentication และ protected pages/API
- RBAC สำหรับบทบาท เช่น `OWNER`, `ADMIN`, `DISPATCHER`, `TECHNICIAN`, `ACCOUNTANT` ตามแต่ละ flow
- branch-scoped access โดยใช้ branch จาก authenticated session user เป็น source of truth
- customer, service location, aircon unit และ job management foundation
- job detail UI สำหรับ staff และ technician-oriented job detail flow
- technician assignment และ job evidence/photo flow foundation
- reporting foundation สำหรับ service jobs summary
- invoice/payment API foundation
- staff invoice list/detail UI
- create invoice from job detail สำหรับ `OWNER` / `ADMIN`
- Thai payment instruction card บน invoice detail
- real payment slip image upload
- protected staff slip file access
- manual payment verification/rejection โดย staff
- invoice paid state หลัง staff verify payment
- LINE invoice/job reminder dry-run preview
- focused E2E/security validation discipline

## Payment And Slip Verification Model

Airbiz ออกแบบสำหรับวัฒนธรรมการชำระเงินในไทยแบบ PromptPay/manual bank transfer ก่อน:

- invoice detail แสดงยอดชำระ เลขใบแจ้งหนี้ และคำแนะนำการโอนเงินภาษาไทย
- staff สามารถอัปโหลดรูปสลิปที่ได้รับจากลูกค้าเป็นหลักฐานการชำระเงิน
- ระบบเก็บ object key ของสลิป ไม่เก็บ raw file/base64 ใน DB
- staff ที่มีสิทธิ์จึงเปิดดูสลิปผ่าน protected endpoint ได้
- สลิปเป็นเพียงหลักฐานที่ลูกค้าส่งมา ไม่ใช่ proof ว่าเงินเข้าจริง
- invoice จะเป็น `PAID` หลัง staff ตรวจสอบกับรายการเงินจริงและกด verify เท่านั้น
- staff สามารถ reject payment พร้อมเหตุผลได้

สิ่งที่ยังไม่มีใน payment flow: PromptPay QR generation, OCR, bank reconciliation, bank API, payment gateway, public payment portal, receipt และ tax invoice

## Security Model

แนวทางความปลอดภัยที่ repo นี้ยึดตอนนี้:

- session user เป็น source of truth สำหรับ role และ branch scope
- API ไม่ควรรับ `branchId` จาก client เพื่อกำหนด scope ของข้อมูลสำคัญ
- RBAC ใช้ guard/decorator pattern ฝั่ง API และ protected UI ฝั่ง web
- invoice/payment/slip/reminder flow จำกัดตามบทบาทที่เหมาะสม
- slip file access เป็น protected staff route ไม่ expose raw filesystem path
- reminder endpoint เป็น dry-run preview เท่านั้น ไม่ส่ง LINE จริงและไม่ใช้ LINE token
- validation ต้องแยก pass/fail/skipped ชัดเจน และไม่ถือ skipped tests เป็น proof
- secrets, env values, tokens, cookies, session data, recovery codes และ private keys ต้องไม่ถูก print หรือ commit

## Intentionally Not Implemented Yet

รายการนี้ยังไม่ใช่ feature ที่มีใน repo:

- real outbound LINE sending
- LINE queue/retry worker/scheduler
- customer LINE linking flow
- PromptPay QR generation
- direct KBank/Krungthai/SCB/Bangkok Bank API integration
- payment gateway integration
- OCR slip verification
- automatic payment verification
- public customer payment portal
- receipt/tax invoice logic
- production object storage/S3
- controlled staging/business-use deployment URL
- monitoring/incident operations

## Tech Stack

- Monorepo: pnpm workspace
- Frontend: Next.js + TypeScript
- Backend: NestJS + TypeScript
- Database: PostgreSQL
- ORM: Prisma
- Local services: Docker Compose
- E2E: Playwright
- Payment proof storage: local upload storage pattern for current MVP
- Notification foundation: LINE webhook/dry-run reminder foundation, no real outbound sending yet

## Local Development Setup

Windows PowerShell:

```powershell
Copy-Item .env.example .env
.\scripts\setup.ps1
pnpm dev:api
pnpm dev:web
```

macOS / Linux:

```bash
cp .env.example .env
docker compose up -d
pnpm install
pnpm --dir prisma prisma generate
pnpm dev:api
pnpm dev:web
```

Local URLs:

- Web: `http://localhost:3000`
- API health: `http://localhost:4000/health`

ก่อนรัน E2E ที่สร้าง fixture เอง ให้ใช้ local/dev database เท่านั้น และอย่าใช้ production env

## Important Commands

```powershell
docker compose up -d
pnpm install
pnpm dev:api
pnpm dev:web
pnpm.cmd --filter api build
pnpm.cmd --filter web exec tsc --noEmit
powershell -ExecutionPolicy Bypass -File scripts/run-validation.ps1 -PlaywrightSpec e2e/reminders-api-auth.spec.ts
powershell -ExecutionPolicy Bypass -File scripts/check-context-budget.ps1
powershell -ExecutionPolicy Bypass -File scripts/auto-cleanup.ps1
```

Database commands:

```powershell
pnpm --dir prisma prisma generate
pnpm --dir prisma prisma migrate dev
pnpm --dir prisma prisma studio
```

## Demo Flow

demo ที่สื่อภาพรวม product core ได้ดีที่สุด:

1. เปิด job detail ที่มีข้อมูลลูกค้า สถานที่บริการ เครื่องแอร์ และงานบริการ
2. สร้าง invoice จาก job detail
3. เปิด invoice detail และชี้ให้เห็น Thai payment instructions
4. อัปโหลดรูปสลิปเป็น payment proof
5. ดูสถานะ `PENDING_VERIFICATION`
6. staff เปิดดู slip ผ่าน protected link
7. staff verify payment แล้ว invoice เปลี่ยนเป็น `PAID`
8. เปิด reminder dry-run preview สำหรับ invoice/job เพื่อแสดงว่า LINE message preview ยังเป็น dry-run และไม่ส่งจริง

ดู script สำหรับ demo 3 นาทีได้ที่ [docs/demo-script-3-min.md](docs/demo-script-3-min.md)

## Validation / Testing Discipline

repo นี้เน้นหลักฐานที่ตรวจได้จริง:

- `git diff --check` สำหรับ whitespace/diff hygiene
- API build และ web typecheck สำหรับ changes ที่กระทบ code
- focused Playwright spec สำหรับ flow ที่เกี่ยวข้อง
- `scripts/check-context-budget.ps1` เป็น warning-only report สำหรับ line count/context budget
- `scripts/auto-cleanup.ps1` เป็น report-only cleanup scan
- ห้ามนับ skipped tests เป็น proof
- ห้ามบอกว่า validation ผ่านถ้าไม่ได้รันจริงและไม่มี output

## Governance And Operating Docs

เอกสาร governance/operating ที่ต้องเก็บไว้:

- [01-master-plan](docs/01-master-plan.md)
- [02-security-baseline](docs/02-security-baseline.md)
- [03-permissions-matrix](docs/03-permissions-matrix.md)
- [04-roadmap-12-weeks](docs/04-roadmap-12-weeks.md)
- [05-project-constitution](docs/05-project-constitution.md)
- [06-engineering-decision-rules](docs/06-engineering-decision-rules.md)
- [07-monitoring-alerting-bcp](docs/07-monitoring-alerting-bcp.md)
- [08-release-acceptance-checklist](docs/08-release-acceptance-checklist.md)
- [09-rules-traceability-matrix](docs/09-rules-traceability-matrix.md)
- [Current status](docs/status/current-status.md)
- [Work log](docs/status/work-log.md)
- [Security and validation notes](docs/security-and-validation-notes.md)
- [Testing runbook](docs/testing-runbook.md)
- [Staging and business-use readiness plan](docs/staging-deployment-plan.md)
- [Screenshots checklist](docs/screenshots-checklist.md)
- [V1 demo release notes](docs/release-notes-v1-demo.md)

Screenshots are currently documented as a manual capture checklist only. Actual screenshot image files should not be implied unless they are captured and committed later.

## Current Project Status

สถานะปัจจุบันคือ MVP/internal tool/demo-ready product core สำหรับงานบริการแอร์ในไทย มี core flow ด้านลูกค้า งานช่าง ใบแจ้งหนี้ สลิป การตรวจสอบการชำระเงิน และ reminder dry-run แล้ว แต่ยังไม่มี production notification, payment automation, public payment portal, receipt/tax invoice, object storage production setup, monitoring หรือ deployment URL

ดูสถานะล่าสุดที่ [docs/status/current-status.md](docs/status/current-status.md)

## Demo Summary

Airbiz Service OS is a Thailand-first service operations MVP for air-conditioning businesses. It demonstrates secure branch-scoped job, invoice, manual payment proof, staff verification, and reminder-preview workflows without overstating production SaaS readiness.
