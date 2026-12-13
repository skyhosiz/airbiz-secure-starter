# Airbiz Service OS

Airbiz is a portfolio prototype for Thai air-conditioning service teams. It
connects customer records, service locations, equipment, dispatch, field work,
invoices, and payment evidence in one workflow.

## What It Does

- Staff manage customers, schedule jobs, assign technicians, and review service reports.
- Technicians see assigned work and can add job notes, status updates, and photos.
- Staff issue invoices and may share a tokenized link for customers to submit payment evidence.
- Authorized staff review or reject evidence. An invoice becomes paid only after explicit staff verification.
- Staff can inspect branch-scoped notification metadata and preview reminder messages.

## Architecture

```mermaid
flowchart LR
    Browser["Staff, technician, or customer browser"] --> Web["Next.js App Router"]
    Web --> API["NestJS API"]
    Browser -->|"Browser API requests"| API
    API -->|"Prisma"| DB[("PostgreSQL")]
    API --> Files["Local upload storage"]
```

| Area | Directory | Responsibility |
| --- | --- | --- |
| Web | `apps/web` | TypeScript UI, server-rendered pages, and Playwright tests |
| API | `apps/api` | Authentication, authorization, validation, and business operations |
| Data | `prisma` | Relational schema, PostgreSQL migrations, and client generation |
| Engineering | `docs`, `scripts`, `hooks` | Design decisions, validation, operating rules, and Git checks |

Branch-scoped relations connect customers, service locations, units, and jobs.
Invoices, payments, and notification records capture the operational workflow.

## Security Design

NestJS validates requests and enforces roles and branch scope using the signed
session identity. Technician routes also check assignment. The API supports
Argon2id password hashing, TOTP and recovery codes, session revocation, and rate
limits. Customer payment links expose a restricted invoice view. Staff access
to slip files uses authenticated, scoped routes.

[Security notes](docs/security-and-validation-notes.md) |
[Payment trust design](docs/payments/payment-trust-reconciliation-roadmap.md)

## Local Setup

Use Node.js 24, pnpm 10.33.0, Docker Compose, and an isolated development
database. The development Compose file publishes database and cache ports.
Use a trusted local network and restrict access to those ports.

```powershell
Copy-Item .env.example .env
docker compose up -d
pnpm.cmd install --frozen-lockfile
pnpm.cmd --dir prisma run generate
```

Configure local `DATABASE_URL` and `UPLOAD_LOCAL_DIR` and provide fresh values
for `SESSION_SECRET`, `LINE_CHANNEL_SECRET`, and `MFA_TOTP_ENCRYPTION_KEY`.
The latter must encode a 32-byte key. Load the local database setting into
PowerShell before applying migrations. Configure the synthetic staff accounts
from the env template before running the development seed.

```powershell
pnpm.cmd --dir prisma exec prisma migrate deploy
pnpm.cmd --filter api run seed:auth-dev
pnpm.cmd --filter api run start:dev
# In a separate PowerShell:
pnpm.cmd --filter web run dev
```

Open the web UI at `http://localhost:3000` and check API health at
`http://localhost:4000/health`.

## Testing And AI-Assisted Engineering

- [Testing runbook](docs/testing-runbook.md) describes isolated runtime prerequisites,
  focused Playwright checks, and full-suite evidence.
- [Agent operating contract](AGENTS.md) routes instructions into scoped policy
  modules for context budgets, approval, security, and validation.
- [Project status](docs/status/current-status.md) records local Playwright evidence:
  167 passed, 0 failed, 0 skipped on an isolated PostgreSQL database with synthetic data.
- The Git hook checks staged status docs and whitespace; the
  [work log](docs/status/work-log.md) records validation and remaining risks.

The application implements field-service workflows. AI assistance is part of
the development process and its review controls.

## Known Limitations

This is a prototype for review with synthetic data. Uploads are stored locally.
Reminders are previews, and payment verification is manual. Live integrations,
staging evidence, production operation, and processing of real customer data
remain outside the verified scope.

[Three-minute demo walkthrough](docs/demo-script-3-min.md) |
[Pilot prerequisite audit](docs/pilot-rehearsal-prerequisite-audit.md)
