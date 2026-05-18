# Local Rehearsal Preparation Checklist

Status: local preparation only. This is not official controlled pilot
rehearsal proof and does not approve real customer data.

## Purpose

Use this checklist to rehearse controlled-pilot-like flows locally with
demo-like data before a real private staging environment exists.

## Local-Only Scope

- Use local Web/API, local database, and local upload storage only.
- Do not run the official controlled pilot rehearsal from this checklist.
- Do not treat local proof as staging, HTTPS, backup, or incident proof.
- Keep official controlled pilot rehearsal NO-GO until prerequisites 1-7 are
  READY.

## What Can Be Rehearsed Locally

- Login, RBAC, and branch-scope behavior.
- Customer, service location, job, and technician assignment flows.
- Technician job detail, status, notes, and evidence/photo flows.
- Invoice creation, invoice detail, and Thai payment instruction display.
- Public `/pay/[token]` customer-safe invoice view.
- Demo slip upload as evidence only.
- Staff protected slip view, manual verify, and manual reject paths.
- Pending payment review queue, dashboard next actions, and service reports.
- Reminder dry-run preview only.

## What Cannot Count Without VPS/Staging/HTTPS

- Private staging URL, domain, DNS, HTTPS, CORS, or secure-cookie proof.
- VPS/Docker deployment, persistent upload volume, or backup/restore proof.
- Demo/real-data separation in staging.
- Incident owner/channel readiness.
- Real payment confirmation, real LINE delivery, OCR, payment gateway, bank
  API, auto-paid, or auto-reconcile proof.

## Required Local Prerequisites

- Clean working tree before full local proof.
- Docker Postgres/Redis running for the local stack.
- Prisma generated and migrations applied as needed.
- API reachable at `http://127.0.0.1:4000`.
- Web reachable at `http://127.0.0.1:3000`.
- Local/dev/test environment names present without printing values.
- Direct Playwright run uses demo-like data only.

## Demo-Like Data Rules

- Use fake customers, jobs, branches, invoices, slips, and phone-like values.
- Do not use real customer data, real phone numbers, real payment data, or real
  customer slip images.
- Do not use production database URLs or production upload paths.
- Do not print secrets, passwords, cookies, sessions, tokens, or database URLs.

## Suggested Local Rehearsal Checklist

| Area | Local check |
| --- | --- |
| Preflight | Confirm clean git status, local env names, API/Web reachability |
| Auth/RBAC | Confirm allowed roles work and wrong-role access is denied |
| Branch scope | Confirm cross-branch data is not visible |
| Customer/job | Create or inspect demo customer, location, job, and assignment |
| Technician | Confirm assigned technician workflow and evidence behavior |
| Invoice | Create invoice from demo job and inspect invoice detail |
| Public payment | Open public token page without staff cookies |
| Slip upload | Upload demo image and confirm invoice is not PAID |
| Staff review | Verify or reject only through existing staff decision path |
| Dashboard/report | Confirm next-action and report guidance is scan-only |
| Full E2E | Count proof only if failed=0, skipped=0, and did-not-run=0 |

## PASS / FAIL / SKIPPED Rules

- PASS means behavior was observed locally with safe evidence.
- FAIL means behavior was wrong, unsafe, or changed state unexpectedly.
- SKIPPED means not run, blocked, unavailable, or missing prerequisites.
- SKIPPED is not PASS.
- Any skipped or failed item prevents a full local rehearsal proof claim.

## Risks

- Local proof can hide staging-only issues such as HTTPS, CORS, cookies,
  persistent upload storage, backup, restore, and incident response.
- Local E2E may mutate local/dev database rows and upload files.
- Payment verification remains a staff decision simulation, not bank proof.
- Real customer data remains BLOCKED.

## Validation Commands

```powershell
git status --short --untracked-files=all
pnpm.cmd --dir apps/web exec tsc --noEmit --project tsconfig.json
pnpm.cmd --filter web exec playwright test --workers=1 --reporter=list
```

## Explicit Boundary

Local proof is not official staging proof, controlled pilot rehearsal proof, or approval to use real customer data.
