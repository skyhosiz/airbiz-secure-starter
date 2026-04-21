# AirBiz Secure Starter

Starter monorepo สำหรับระบบบริหารงานช่างแอร์แบบ security-first

## เครื่องมือ / แอปที่ต้องติดตั้ง
1. **Visual Studio Code** - ใช้เขียนโค้ด
2. **Git** - ใช้ version control
3. **Node.js LTS** - runtime สำหรับ Next.js / NestJS
4. **pnpm** - package manager
5. **Docker Desktop** - รัน PostgreSQL และ Redis ในเครื่อง
6. **Postman** หรือ **Insomnia** - ทดสอบ API
7. **TablePlus** หรือ **DBeaver** - ดูฐานข้อมูล PostgreSQL
8. **1Password** หรือ **Bitwarden** - เก็บ secret อย่างปลอดภัย

## Stack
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

## Workflow และ Pre-commit Hook
หลัง clone repo ให้ติดตั้ง pre-commit hook ด้วยคำสั่ง:

```bash
./scripts/install-hooks.sh
```

บน Windows ที่ใช้ Git Bash ให้รันจาก PowerShell ได้ด้วย:

```powershell
& "C:\Program Files\Git\bin\bash.exe" ./scripts/install-hooks.sh
```

hook นี้ copy จาก `hooks/pre-commit` ไปที่ `.git/hooks/pre-commit` และตั้ง execute bit ให้ local repo

ก่อน commit hook จะบังคับ:
- ต้อง stage `docs/status/current-status.md`
- ต้อง stage `docs/status/work-log.md`
- ห้าม stage ไฟล์ใน `test-results/`
- ห้าม stage ไฟล์ `*.tsbuildinfo`
- ห้ามมี whitespace error จาก `git diff --cached --check`

## Workflow การทำงานต่อ 1 ก้อน
ทำงานทีละก้อนเล็ก ๆ และตรวจหลักฐานก่อน commit:

1. แก้เฉพาะไฟล์ใน scope ของก้อนนั้น
2. verify ด้วยคำสั่งที่เหมาะกับก้อนงาน
3. อัปเดต `docs/status/current-status.md`
4. append log ลง `docs/status/work-log.md`
5. stage ไฟล์งานพร้อม status docs
6. ตรวจ `git status --short`
7. commit

ห้ามสรุปว่างานเสร็จหรือผ่านแล้วถ้ายังไม่มีหลักฐาน verify ที่ตรวจได้จริง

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

## Governance และ operating docs
- [01-master-plan](docs/01-master-plan.md)
- [02-security-baseline](docs/02-security-baseline.md)
- [03-permissions-matrix](docs/03-permissions-matrix.md)
- [04-roadmap-12-weeks](docs/04-roadmap-12-weeks.md)
- [05-project-constitution](docs/05-project-constitution.md)
- [06-engineering-decision-rules](docs/06-engineering-decision-rules.md)
- [07-monitoring-alerting-bcp](docs/07-monitoring-alerting-bcp.md)
- [08-release-acceptance-checklist](docs/08-release-acceptance-checklist.md)
- [09-rules-traceability-matrix](docs/09-rules-traceability-matrix.md)
