# Pilot Monitoring And Incident Gate

Status: decision runbook for controlled pilot planning only.

This gate documents the minimum monitoring and incident response path before
real customer data is used. It does not add Sentry, Prometheus, alerting code,
health-check code, deployment config, or runtime behavior.

## Verified Current State

- API has `/health`.
- Current `/health` returns only `status`, `service`, and `timestamp`.
- Current `/health` does not check database connectivity, upload storage,
  migration state, upload directory, queues, or external dependencies.
- Prisma connects during module init.
- API bootstrap uses helmet, local-only CORS, global rate limit, and validation
  pipe.
- No runtime Sentry, Prometheus, metrics, or alerting implementation was found
  during Gate E discovery.
- `docs/07-monitoring-alerting-bcp.md` is broad planning, not a pilot-specific
  operating decision.

## Pilot Decision

Use a simple external uptime monitor for the controlled pilot and keep incident
handling operator-led. Do not add observability code until the pilot deployment
topology, contact path, and failure thresholds are confirmed.

Minimum pilot monitor targets:

- staff Web URL availability
- API `/health` availability, treated as shallow app health only
- server disk usage, including the upload volume
- database backup success/failure
- upload root backup success/failure
- reverse proxy TLS certificate expiry
- API process restarts or crash loops

## Incident Channels

- Choose one owner/admin incident channel before real data.
- Keep alerts out of the product LINE reminder flow.
- Do not use customer-facing LINE sending for system incidents.
- Record who owns SEV-1 and SEV-2 response before pilot start.
- Keep phone escalation available for data exposure, DB outage, and payment
  state risk.

## Severity Rules

- SEV-1: data exposure, unauthorized access, database unavailable, login down
  for all staff, upload evidence loss, or payment state corruption.
- SEV-2: invoice creation, payment review, slip upload, public token payment
  page, or technician photo flow degraded but with a manual workaround.
- SEV-3: slow pages, isolated report/dashboard issues, or role-specific issue
  that does not block core operations.
- SEV-4: warning, noise, documentation gap, or planned follow-up.

## Critical Flow Response

- Auth incident: stop pilot activity, preserve logs, do not print sessions or
  cookies, rotate secrets if exposure is suspected.
- Payment incident: fail closed into manual review; do not mark invoices `PAID`
  from uncertain evidence.
- Upload incident: stop accepting new evidence if storage is unsafe; preserve
  existing files, database object keys, and backup artifacts.
- Database incident: follow the Gate B restore path and avoid direct restore
  over live pilot data.
- Public token incident: revoke affected links where possible and avoid exposing
  staff invoice data.

## Operator Log Rules

- Logs may include timestamps, request path categories, status codes, and
  incident IDs.
- Logs must not print secrets, cookies, session values, passwords, recovery
  codes, MFA secrets, raw payment evidence, database URLs, or full customer
  personal data.
- Keep a short incident note with time, impact, owner, action, and follow-up.

## Do Not Claim Yet

- Sentry is implemented.
- Prometheus or Grafana metrics exist.
- Real alert routing is automated.
- Product LINE sending can deliver incidents.
- `/health` proves database or upload storage health.
- Production monitoring is complete.

## Next Safest Step

Before real-data pilot, choose either:

- an operator-run pilot monitor checklist using external uptime and server
  checks, or
- a separate implementation slice for deeper readiness checks and error
  tracking after explicit approval.
