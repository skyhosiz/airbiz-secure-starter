# Airbiz Service OS Staging and Business-Use Readiness Plan

This document is a conservative Phase 2 plan for controlled staging and business-use readiness for Airbiz Service OS.

This is not production SaaS yet. It is also not just a presentation demo. The purpose is to define the path from the local `v1.0.0-demo` release toward safe real usage in a family business, while keeping future SaaS growth possible.

No real customer payment automation, payment gateway processing, real outbound LINE notifications, or production customer data should be used until the readiness gates below are satisfied.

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
- Keeps this as a controlled staging/internal environment without claiming production SaaS readiness.

Deploying before customer portal, storage, backup, TLS, cookie/CORS, and access decisions are made may create a public app that still cannot safely support the real customer workflow. Staging is useful now, but it should support controlled validation instead of pretending the SaaS is production-ready.

## Business-Use Readiness Gates

These gates should be resolved before using the system with real customer data or customer self-service:

1. Customer payment portal is needed before real customer self-service.
2. Slip upload storage must move from local-only assumptions toward persistent, backup-safe storage before real customer data.
3. Notification strategy exists before real deployment.
4. Monitoring/alerting plan exists before real business use.
5. Backup/restore alert path exists.
6. LINE remains dry-run until opt-in, queue, retry, scheduler, audit, and safe send controls exist.
7. Notification failure degraded mode is defined.
8. Staff knows the manual fallback if LINE or notification sending fails.
9. Public access must be restricted for early business use.
10. HTTPS/TLS and secure cookie/CORS strategy must be decided before deployment.
11. PostgreSQL backup/restore must exist before real business data.
12. Demo/staff accounts and production-like accounts must be separated.
13. No real payment automation, OCR, or bank API should be claimed yet.

## Notification And Alerting Readiness

Notifications are business-use requirements, not optional presentation features. The current LINE reminder dry-run remains the safe baseline. The payment notification outbox foundation is an internal event model/audit step only; real outbound notification sending still requires queue/worker processing, retry, idempotency, audit, opt-in, and degraded-mode behavior to be designed and validated.

Customer notifications must cover:

- Appointment reminders.
- Invoice/payment reminders.
- Repeat-service cleaning reminders.
- Customer-facing messages must not expose internal staff data, branch-only notes, internal job status details, or operational comments.
- Customer-facing messages should use sanitized, minimal data only.

Staff and operations notifications must cover:

- Upcoming jobs.
- Overdue jobs.
- Invoices unpaid past due date.
- Payment slip pending verification.
- Rejected payment follow-up.
- Technician assignment or schedule changes.

System and incident alerts must cover:

- API health down.
- Web unavailable.
- Error rate spike.
- Auth/login failure spike.
- Webhook signature failures.
- Suspicious upload attempts.
- Backup failure.
- Storage usage warning.
- Queue backlog.
- Notification send failures.

LINE and notification implementation rules:

- The current LINE reminder dry-run remains the safe baseline.
- Internal notification outbox events are not delivery proof and do not imply payment confirmation.
- Real outbound LINE must use queue, retry, idempotency, and audit.
- Do not send LINE directly inside request handlers.
- Dry-run must remain available after real send exists.
- Tests must not send real LINE messages.
- LINE token values must not appear in logs, docs, screenshots, or PR output.
- Recipient identifiers should be masked where appropriate.
- Alert routing must identify owner/admin responsibility for business-impacting failures.

## Recommended Implementation Order

1. Customer Payment Portal MVP
2. Notification event model and reminder queue design
3. Staff notification center / pending action dashboard
4. Controlled LINE outbound sending with queue/retry/audit/opt-in
5. Monitoring and incident alerts
6. Controlled business deployment

This order keeps the public-facing workflow, evidence storage, and security boundaries ahead of a broader deployment. It also avoids turning staging into a production-looking surface before the system can safely handle customer-facing payment and notification flows.

## Deployment Options

| Option | Pros | Cons | Risk | Storage implication | Cookie/CORS implication |
| --- | --- | --- | --- | --- | --- |
| Single VPS + Docker Compose | Simple topology, low cost, strong control over network, volumes, TLS, and logs | Requires server hardening, backup setup, deploy process, and operator discipline | Medium | Persistent local volume can support controlled staging uploads, but is not final business storage | Easiest to reason about with fixed Web/API hosts |
| Render/Fly/Railway-like PaaS | Managed deploy UX, managed database options, less server administration | Platform-specific behavior, persistent upload storage may be limited or non-obvious | Medium | Prefer managed volume/object storage; local disk may not be durable | Needs explicit Web/API origin setup |
| Vercel Web + separate API host | Strong Next.js hosting path and preview workflow | More host/cookie/CORS complexity; API, uploads, database, and secrets remain separate | Medium-high | API host still needs persistent upload storage or object storage | Highest first-staging risk for session cookie mismatch |
| Local-only tunnel | Fastest for temporary guided demo | Not a stable staging environment; reliability and access control are weak | Medium-high | Uses local machine storage only | Useful only for one-off demos, not business-use readiness |

## Required Environment Variable Names

Do not commit or print values. Configure values only through the deployment platform secret manager or a protected server environment file.

Shared/runtime URL names:

- `NODE_ENV`
- `APP_NAME`
- `APP_URL`
- `API_URL`
- `NEXT_PUBLIC_API_URL`

API/database/storage names:

- `DATABASE_URL`
- `REDIS_URL`
- `UPLOAD_LOCAL_DIR`
- `API_RATE_LIMIT_MAX`
- `API_RATE_LIMIT_WINDOW_MS`

API secret names:

- `SESSION_SECRET`
- `LINE_CHANNEL_SECRET`
- `MFA_TOTP_ENCRYPTION_KEY`

Reserved/future integration names:

- `LINE_WEBHOOK_PATH`
- `LINE_CHANNEL_ACCESS_TOKEN`
- `S3_ENDPOINT`
- `S3_REGION`
- `S3_BUCKET_PRIVATE`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `SENTRY_DSN`

Bootstrap/seed names:

- `OWNER_EMAIL`
- `OWNER_TEMP_PASSWORD`
- `ADMIN_EMAIL`
- `ADMIN_TEMP_PASSWORD`
- `AUTH_SEED_DISPATCHER_EMAIL`
- `AUTH_SEED_DISPATCHER_TEMP_PASSWORD`
- `AUTH_SEED_TECHNICIAN_EMAIL`
- `AUTH_SEED_TECHNICIAN_TEMP_PASSWORD`
- `BOOTSTRAP_OWNER_TEMP_PASSWORD`
- `BOOTSTRAP_OWNER_CONFIRM`
- `BOOTSTRAP_OWNER_ALLOW_PRODUCTION`

## Security Concerns

- Secrets: keep all secrets in the host/platform secret store. Do not print values in logs, docs, screenshots, or PRs.
- HTTPS: if `NODE_ENV=production`, auth cookies are secure cookies and require HTTPS.
- CORS: staging Web/API origins must be planned before changing runtime CORS behavior.
- Upload files: a local persistent upload volume is acceptable for controlled staging only; before real customer data, move to a backup-safe persistent storage plan or object storage adapter.
- Slip access: keep protected staff access; do not expose raw filesystem paths.
- Rate limit: use staging-appropriate rate limits, not broad local test values unless the environment is explicitly test-only.
- Demo/staff accounts: separate demo accounts, staff accounts, and production-like accounts. Do not reuse demo credentials for business data.
- Public access: restrict access using firewall, VPN, basic auth, IP allow-listing, or equivalent control.
- LINE and notifications: keep reminder behavior as dry-run preview until opt-in, queue, retry, scheduler, idempotency, audit, degraded-mode, and safe send controls exist.
- Payments: do not claim production payment processing, bank reconciliation, payment gateway, OCR, receipt, or tax invoice readiness.

## Minimum Staging Acceptance Checklist

- API health endpoint responds.
- Web app loads over the intended staging URL.
- Login works with a demo or controlled staff account.
- Customer/job pages load.
- Job detail page loads.
- Create invoice from job detail works.
- Thai payment instructions are visible on invoice detail.
- Payment slip upload works with allowed image MIME types.
- Protected staff slip view works.
- Staff verify/reject payment works.
- Invoice becomes `PAID` after staff verification.
- LINE invoice/job reminder dry-run preview works.
- Staff pending-action notifications or dashboard behavior are defined before business use.
- Incident alert routing for owner/admin responsibility is defined before business use.
- No secrets or env values appear in application logs, server logs, screenshots, or PR output.
- Generated E2E artifacts do not dirty the repository.

## Explicit Defers

- Production S3/object storage
- Real outbound LINE sending
- Payment gateway or bank API integration
- OCR slip verification
- Public customer payment portal
- Monitoring and incident operations beyond minimal staging notes
- Production SaaS hardening

## Go / No-Go

Go:

- Keep this docs-only readiness plan.
- Decide customer portal scope, storage persistence, access restrictions, domains, TLS approach, secrets handling, backup approach, account policy, and cookie/CORS strategy.
- Use controlled staging to validate the business workflow before any real customer-facing rollout.

No-go:

- Do not create cloud resources yet.
- Do not deploy real customer data.
- Do not expose public customer self-service until the customer portal and storage gates are resolved.
- Do not enable real LINE sending.
- Do not claim payment gateway, bank API, OCR, receipt, tax invoice, or production SaaS readiness.
- Do not patch CORS/cookie behavior until staging domains and access model are decided.
