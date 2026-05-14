# Airbiz Service OS Staging and Business-Use Readiness Plan

This document is a conservative controlled-pilot readiness plan for Airbiz Service OS. It is not a production SaaS launch plan.

Airbiz now has a public `/pay/[token]` payment-link foundation and public slip upload by token, but pilot access, storage, deployment, monitoring, and operating gates still need to be closed before real customer data is used.

No real customer payment automation, payment gateway processing, real outbound LINE notifications, public SaaS registration, OCR, bank API, auto-reconcile, or auto-paid behavior should be enabled in the next slice.

## Recommended Path

Use a single VPS with Docker Compose for the first controlled staging/business-readiness environment.

Recommended services:

- Web app: Next.js app from `apps/web`
- API app: NestJS app from `apps/api`
- Database: PostgreSQL
- Redis: optional, only if a future runtime path needs it
- Upload storage: persistent local upload volume for controlled staging only; not final production storage
- Reverse proxy/TLS: Caddy, Nginx, or Traefik

## Why This Path Is Safest

- Fewer moving parts for the first staging environment.
- Easier cookie, CORS, and host control because Web/API/database/storage stay under one deployment boundary.
- Avoids first-staging complexity from splitting Web onto Vercel and API onto another host.
- Aligns with the current local upload model, where payment slips and job photos use `UPLOAD_LOCAL_DIR`.
- Keeps this as controlled staging/internal use without claiming production SaaS readiness.

Deploying before storage, backup, TLS, cookie/CORS, account separation, and access decisions are made may create a public app that still cannot safely support the real customer workflow. Staging should support controlled validation first.

## Business-Use Readiness Gates

Resolve these gates before using the system with real customer data or broad customer self-service:

1. Payment-link/public portal scope is limited to controlled pilot access.
2. Slip upload storage has a persistent and backup-safe decision.
3. PostgreSQL backup and restore drill exists.
4. Demo/seed data and real staff/customer data are separated.
5. Notification strategy exists before real deployment.
6. Monitoring/alerting plan exists before real business use.
7. Backup/restore alert path exists.
8. LINE remains dry-run until opt-in, queue, retry, scheduler, audit, and safe send controls exist.
9. Notification failure degraded mode is defined.
10. Staff knows the manual fallback if LINE or notification sending fails.
11. Public access is restricted for early business use.
12. HTTPS/TLS and secure cookie/CORS strategy are decided before deployment.
13. No real payment automation, OCR, gateway, bank API, auto-paid, or auto-reconcile claim is made.

## Notification And Alerting Readiness

Notifications are business-use requirements, not optional presentation features. The current LINE reminder dry-run remains the safe baseline. The payment notification outbox foundation is internal event/audit metadata only; real outbound notification sending still requires queue/worker processing, retry, idempotency, audit, opt-in, and degraded-mode behavior.

Customer notifications must cover appointment reminders, invoice/payment reminders, repeat-service cleaning reminders, and customer-safe wording only.

Staff and operations notifications must cover upcoming jobs, overdue jobs, unpaid invoices, payment slip pending verification, rejected payment follow-up, and schedule changes.

System and incident alerts must cover API health, web availability, error spikes, auth/login failure spikes, webhook signature failures, suspicious uploads, backup failure, storage usage, queue backlog, and notification failures.

LINE and notification implementation rules:

- The current LINE reminder dry-run remains the safe baseline.
- Internal notification outbox events are not delivery proof and do not imply payment confirmation.
- Real outbound LINE must use queue, retry, idempotency, and audit.
- Do not send LINE directly inside request handlers.
- Dry-run must remain available after real send exists.
- Tests must not send real LINE messages.
- LINE token values must not appear in logs, docs, screenshots, or PR output.
- Recipient identifiers should be masked where appropriate.

## Recommended Implementation Order

1. Pilot access/storage/deployment gate closure
2. One-page operating guide for controlled staff use
3. Notification event model and reminder queue design
4. Staff notification center / pending action dashboard
5. Controlled LINE outbound sending with queue/retry/audit/opt-in
6. Monitoring and incident alerts
7. Controlled business deployment

This order keeps public-facing workflow, evidence storage, and security boundaries ahead of broader deployment.

## Deployment Options

| Option | Pros | Cons | Risk | Storage implication | Cookie/CORS implication |
| --- | --- | --- | --- | --- | --- |
| Single VPS + Docker Compose | Simple topology, low cost, strong network/volume/TLS/log control | Requires server hardening, backup setup, deploy process, and operator discipline | Medium | Persistent local volume can support controlled staging uploads, not final business storage | Easiest with fixed Web/API hosts |
| Render/Fly/Railway-like PaaS | Managed deploy UX and managed database options | Platform-specific behavior; persistent upload storage may be limited | Medium | Prefer managed volume/object storage | Needs explicit Web/API origin setup |
| Vercel Web + separate API host | Strong Next.js hosting path | More host/cookie/CORS complexity; API, uploads, DB, and secrets remain separate | Medium-high | API host still needs persistent storage | Highest first-staging session-cookie risk |
| Local-only tunnel | Fastest guided demo | Not stable staging; weak reliability/access control | Medium-high | Uses local machine storage only | Useful only for one-off demos |

## Required Environment Variable Names

Do not commit or print values. Configure values only through a deployment secret manager or protected server environment file.

Shared/runtime URL names: `NODE_ENV`, `APP_NAME`, `APP_URL`, `API_URL`, `NEXT_PUBLIC_API_URL`.

API/database/storage names: `DATABASE_URL`, `REDIS_URL`, `UPLOAD_LOCAL_DIR`, `API_RATE_LIMIT_MAX`, `API_RATE_LIMIT_WINDOW_MS`.

API secret names: `SESSION_SECRET`, `LINE_CHANNEL_SECRET`, `MFA_TOTP_ENCRYPTION_KEY`.

Reserved/future integration names: `LINE_WEBHOOK_PATH`, `LINE_CHANNEL_ACCESS_TOKEN`, `S3_ENDPOINT`, `S3_REGION`, `S3_BUCKET_PRIVATE`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `SENTRY_DSN`.

Bootstrap/seed names: `OWNER_EMAIL`, `OWNER_TEMP_PASSWORD`, `ADMIN_EMAIL`, `ADMIN_TEMP_PASSWORD`, `AUTH_SEED_DISPATCHER_EMAIL`, `AUTH_SEED_DISPATCHER_TEMP_PASSWORD`, `AUTH_SEED_TECHNICIAN_EMAIL`, `AUTH_SEED_TECHNICIAN_TEMP_PASSWORD`, `BOOTSTRAP_OWNER_TEMP_PASSWORD`, `BOOTSTRAP_OWNER_CONFIRM`, `BOOTSTRAP_OWNER_ALLOW_PRODUCTION`.

## Security Concerns

- Secrets: keep all secrets in host/platform secret store.
- HTTPS: if `NODE_ENV=production`, auth cookies are secure cookies and require HTTPS.
- CORS: staging Web/API origins must be planned before runtime CORS behavior changes.
- Upload files: local persistent volume is acceptable for controlled staging only; before real customer data, use backup-safe storage or an object storage adapter decision.
- Slip access: keep protected staff access; do not expose raw filesystem paths.
- Rate limit: use staging-appropriate limits, not broad local test values unless test-only.
- Demo/staff accounts: separate demo, staff, and production-like accounts.
- Public access: restrict with firewall, VPN, basic auth, IP allow-listing, or equivalent control.
- LINE and notifications: keep reminder behavior as dry-run preview until safe send controls exist.
- Payments: do not claim production payment processing, bank reconciliation, payment gateway, OCR, receipt, or tax invoice readiness.

## Minimum Staging Acceptance Checklist

- API health endpoint responds.
- Web app loads over intended staging URL.
- Login works with a demo or controlled staff account.
- Customer/job/invoice pages load.
- Create invoice from job detail works.
- Thai payment instructions are visible.
- Payment-link public page works only in the approved pilot access model.
- Payment slip upload works with allowed image MIME types.
- Protected staff slip view works.
- Staff verify/reject payment works.
- Invoice becomes `PAID` only after staff verification.
- LINE invoice/job reminder dry-run preview works.
- Incident alert routing for owner/admin responsibility is defined.
- No secrets or env values appear in logs, screenshots, or PR output.
- Generated E2E artifacts do not dirty the repository.

## Explicit Defers

- Production S3/object storage implementation
- Public SaaS registration
- Real outbound LINE sending
- Payment gateway or bank API integration
- OCR slip verification
- Auto-paid, auto-reconcile, or auto-expire behavior
- Receipt or tax invoice platform
- Monitoring and incident operations beyond minimal staging notes
- Production SaaS hardening

## Go / No-Go

Go:

- Keep this docs-only readiness plan.
- Decide storage persistence, access restrictions, domains, TLS, secrets handling, backup approach, account policy, and cookie/CORS strategy.
- Use controlled staging to validate the business workflow before any real customer-facing rollout.

No-go:

- Do not create cloud resources in this docs slice.
- Do not deploy real customer data.
- Do not expose broad public self-service.
- Do not enable real LINE sending.
- Do not claim gateway, bank API, OCR, receipt, tax invoice, auto-paid, or production SaaS readiness.
- Do not patch CORS/cookie behavior until staging domains and access model are decided.
