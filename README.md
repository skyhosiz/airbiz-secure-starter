# AirBiz Secure Starter

Starter monorepo สำหรับระบบบริหารงานช่างแอร์แบบ security-first

## เครื่องมือ / แอปที่ต้องติดตั้ง
1. **Visual Studio Code** — ใช้เขียนโค้ด
2. **Git** — ใช้ version control
3. **Node.js LTS** — runtime สำหรับ Next.js / NestJS
4. **pnpm** — package manager
5. **Docker Desktop** — รัน PostgreSQL และ Redis ในเครื่อง
6. **Postman** หรือ **Insomnia** — ทดสอบ API
7. **TablePlus** หรือ **DBeaver** — ดูฐานข้อมูล PostgreSQL
8. **1Password** หรือ **Bitwarden** — เก็บ secret อย่างปลอดภัย

## สแตก
- Frontend: Next.js + TypeScript
- Backend: NestJS
- Database: PostgreSQL
- ORM: Prisma
- Cache / Queue: Redis
- Notifications: LINE Messaging API
- Deploy target: Docker + reverse proxy / cloud platform

## สิ่งที่มีใน starter นี้
- หน้า web เริ่มต้น
- API เริ่มต้น
- Prisma schema เริ่มต้น
- Docker Compose สำหรับ Postgres + Redis
- เอกสาร security baseline
- roadmap 12 สัปดาห์

## เริ่มใช้งานบนเครื่อง
### macOS / Linux
```bash
cp .env.example .env
./scripts/setup.sh
pnpm dev:api
pnpm dev:web
```

### Windows PowerShell
```powershell
Copy-Item .env.example .env
.\scripts\setup.ps1
pnpm dev:api
pnpm dev:web
```

### URLs
- Web: http://localhost:3000
- API health: http://localhost:4000/health

## คำสั่งสำคัญ
```bash
docker compose up -d
pnpm install
pnpm dev:web
pnpm dev:api
pnpm --dir prisma prisma generate
pnpm --dir prisma prisma migrate dev --name init
pnpm --dir prisma prisma studio
```

## ลำดับงานที่ควรทำต่อ
1. ผูก auth จริงและบังคับ MFA สำหรับ owner/admin
2. เชื่อม Prisma ใน API
3. ทำ customer / location / aircon unit CRUD
4. ทำ job board + technician page
5. ทำ audit log middleware
6. ทำ signed upload flow สำหรับรูปหน้างาน
7. ทำ LINE notification + reminder queue
8. ทำ backup / restore runbook

## หมายเหตุด้านความปลอดภัย
- อย่า commit `.env`
- เปลี่ยน secret ทุกตัวก่อนใช้งานจริง
- อย่าเก็บข้อมูลบัตรไว้ในระบบ
- อย่าเปิด public bucket ให้รูปหน้างาน
- Owner/Admin ต้องเปิด MFA ทุกบัญชี


## Governance and operating docs
- [01-master-plan](docs/01-master-plan.md)
- [02-security-baseline](docs/02-security-baseline.md)
- [03-permissions-matrix](docs/03-permissions-matrix.md)
- [04-roadmap-12-weeks](docs/04-roadmap-12-weeks.md)
- [05-project-constitution](docs/05-project-constitution.md)
- [06-engineering-decision-rules](docs/06-engineering-decision-rules.md)
- [07-monitoring-alerting-bcp](docs/07-monitoring-alerting-bcp.md)
- [08-release-acceptance-checklist](docs/08-release-acceptance-checklist.md)
- [09-rules-traceability-matrix](docs/09-rules-traceability-matrix.md)
