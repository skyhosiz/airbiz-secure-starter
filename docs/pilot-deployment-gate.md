# Pilot Deployment Gate

Status: decision gate for controlled pilot planning only. This document does not
deploy Airbiz and does not change runtime behavior.

## Decision

Use a single private VPS with Docker Compose for the first controlled pilot.
Run Web, API, database, and upload volume under one deployment boundary behind
Caddy, Nginx, or Traefik with HTTPS enabled.

This is the recommended pilot topology because it keeps cookie, CORS, upload
storage, logs, and backup boundaries simpler than splitting Web and API across
different hosts. It is not the final production SaaS architecture.

## Access Model

- Staff app uses a private or restricted pilot URL.
- Access is auth-only; every staff user must be manually provisioned.
- Allowed staff roles remain OWNER, ADMIN, ACCOUNTANT, DISPATCHER, and
  TECHNICIAN according to existing RBAC.
- No public registration, self-service tenant signup, or broad public SaaS
  onboarding is allowed.
- Public `/pay/[token]` remains token-only and scoped to the payment link.
- Public token pages must not use staff cookies or expose staff invoice data.

## Domain And TLS

- Use HTTPS before real data.
- If `NODE_ENV=production`, auth cookies are secure cookies and require HTTPS.
- Choose fixed pilot Web/API hostnames before changing runtime CORS behavior.
- Do not use local tunnels for persistent pilot use.

## CORS, Cookies, Sessions

- Current API CORS is local-only; pilot CORS needs a separate implementation
  after the pilot Web/API origins are chosen.
- Keep `httpOnly`, signed, `sameSite=lax` session cookies.
- Do not store session values in localStorage, sessionStorage, URLs, logs, or
  docs.
- Rate limits must use pilot-appropriate values, not broad E2E-only values.

## Secrets And Env

- Configure secrets only through a protected server env file or deployment
  secret manager.
- Required API secrets include `SESSION_SECRET`, `LINE_CHANNEL_SECRET`, and
  `MFA_TOTP_ENCRYPTION_KEY`.
- Required runtime/storage values include `DATABASE_URL`, `UPLOAD_LOCAL_DIR`,
  `APP_URL`, `API_URL`, and `NEXT_PUBLIC_API_URL`.
- Never print or commit secret, cookie, session, token, password, recovery code,
  MFA secret, or database URL values.

## Data Separation

- Pilot data must be separated from demo, seed, local, and test data.
- Before real data, complete a database backup and restore drill.
- Persistent local upload volume is acceptable only for controlled pilot if it
  is backup-safe; otherwise choose object storage first.
- Keep a clear operator path for account creation, deactivation, and branch
  access checks.

## Do Not Claim Yet

- Do not claim production-ready SaaS.
- Do not claim public registration or multi-tenant self-service onboarding.
- Do not claim real LINE sending, delivery proof, or notification worker
  processing.
- Do not claim OCR, bank API, payment gateway, QR generation, auto-reconcile,
  auto-expire, or auto-paid behavior.
- Do not claim receipt or tax invoice platform readiness.

## Open Pilot Risks

- CORS is not yet configurable for pilot hostnames.
- Persistent and backup-safe slip storage still needs a final decision.
- Monitoring and incident response are not implemented.
- Payment review audit coverage should be reviewed before live operations.
- One-page operating guide is still required for pilot staff.
