# Pilot Secrets And Env Gate

Status: deployment checklist for controlled pilot planning only. This document
does not change runtime behavior, CORS, cookies, deployment config, or secrets.

## Decision
Before real pilot data, each environment must have its own secrets, database,
upload root, and public/private URLs. Local, staging, pilot, and future
production-like values must not be reused across environments.

## Required Runtime Names
Shared URL and mode names:
- `NODE_ENV`
- `APP_NAME`
- `APP_URL`
- `API_URL`
- `NEXT_PUBLIC_API_URL`

API data and storage names:
- `DATABASE_URL`
- `REDIS_URL`
- `UPLOAD_LOCAL_DIR`
- `API_RATE_LIMIT_MAX`
- `API_RATE_LIMIT_WINDOW_MS`

API secret names required at boot:
- `SESSION_SECRET`
- `LINE_CHANNEL_SECRET`
- `MFA_TOTP_ENCRYPTION_KEY`

`MFA_TOTP_ENCRYPTION_KEY` must be a base64-encoded 32-byte key. It must be
generated per environment and stored outside git.

## Reserved Or Future Names
These names exist as placeholders or future integration points and must not be
treated as active production features without a separate implementation gate:
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `LINE_CHANNEL_ACCESS_TOKEN`
- `S3_ENDPOINT`
- `S3_REGION`
- `S3_BUCKET_PRIVATE`
- `S3_ACCESS_KEY_ID`
- `S3_SECRET_ACCESS_KEY`
- `SENTRY_DSN`

## Separation Rules
- Local `.env` is for local development only.
- Staging and pilot must use different `DATABASE_URL` values.
- Staging and pilot must use different `UPLOAD_LOCAL_DIR` roots or volumes.
- Demo and seed data must not be mixed into a real-data pilot.
- `seed-dev-users.ts` must not be used with `NODE_ENV=production`.
- `bootstrap-owner.ts` production mode requires the explicit production guard.

## Secret Handling Rules
- Do not commit `.env`, `.env.*`, database URLs, cookies, sessions, tokens,
  passwords, password hashes, recovery codes, MFA secrets, private keys, or raw
  customer payment evidence.
- Do not print secret values in logs, screenshots, PR bodies, docs, or status
  entries.
- Store pilot secrets in a protected server env file or secret manager.
- Limit operator access to the smallest practical group.
- Rotate secrets after accidental exposure, operator departure, or pilot
  environment reset.

## Domain, CORS, And Cookie Gate
- Choose fixed pilot Web and API origins before changing runtime CORS behavior.
- Current API CORS is local-only and is not pilot-ready.
- `localhost` and `127.0.0.1` are local-only proof, not staging proof.
- Placeholder URLs, scaffold examples, and example hostnames are not staging
  proof or deployment proof.
- Use HTTPS before real data.
- `NODE_ENV=production` makes auth cookies secure cookies, so HTTPS is required.
- Public `/pay/[token]` remains token-only and scoped.

## Operator Evidence Checklist
Status: NOT READY until operator evidence is recorded.

Use labels and proof references only. Do not request or paste secret values.

Required operator evidence labels:

- pilot Web origin label: ____; pilot API origin label: ____; operator/date: ____
- private/restricted access method label: ____; CORS allowlist decision/proof
  reference: ____; operator/date: ____
- HTTPS/TLS proof reference: ____; `NODE_ENV=production` secure-cookie
  implication reviewed: ____; operator/date: ____
- staging DB label: ____; pilot DB label: ____; demo/real-data separation proof
  reference: ____; operator/date: ____
- staging upload-root label: ____; pilot upload-root label: ____; upload-root
  persistence/restore proof reference: ____; operator/date: ____
- protected env or secret manager storage proof: ____; no-secret-values review
  for docs/logs/screenshots: ____; operator/date: ____
- role account labels only: OWNER/ADMIN ____; DISPATCHER ____; ACCOUNTANT ____;
  TECHNICIAN ____; operator/date: ____
- backup/restore proof reference: ____; incident owner/channel/path label: ____;
  operator/date: ____

Never paste `.env` contents, secret values, `DATABASE_URL`, tokens, cookies,
sessions, credentials, private keys, MFA/recovery secrets, private URLs with
tokens, raw customer data, raw payment evidence, or screenshots containing
secrets.

PASS only when every required label/proof reference is dated, operator-owned,
non-secret, and verifies fixed origins, HTTPS, cookie implication, env
separation, CORS decision, storage separation, protected secret storage,
restricted access, and incident path. FAIL if any field is missing,
unverifiable, uses localhost/demo placeholders as staging proof, exposes
prohibited content, or mixes demo/pilot/real-data resources.

## Upload Storage Gate
- `UPLOAD_LOCAL_DIR` stores payment slips and job photos outside the database.
- The upload root must be persistent and included in backup/restore scope.
- Do not point pilot uploads at local demo paths.
- Do not log raw file paths or customer evidence.

## Do Not Claim Yet
- Do not claim production SaaS readiness.
- Do not claim public registration or self-service tenant onboarding.
- Do not claim real LINE sending or delivery proof.
- Do not claim OCR, bank API, payment gateway, auto-paid, auto-reconcile, or
  auto-expire behavior.

## Next Gate
After this checklist is accepted, the safest next step is an operator-facing
pilot environment checklist or a small read-only env preflight in a separate
approved slice.
