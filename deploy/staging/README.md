# Airbiz Staging Deployment Scaffold

Status: placeholder-only private staging scaffold. This does not deploy Airbiz,
approve real customer data, or approve official rehearsal.

## Operator Inputs

Fill labels only in shared notes:

- `STAGING_URL_LABEL`
- `VPS_PROVIDER_LABEL`
- `VPS_OWNER`
- `ACCESS_RESTRICTION_METHOD`
- `DOMAIN_OR_PRIVATE_URL_LABEL`
- `HTTPS_METHOD`
- `DEMO_DB_LABEL`
- `UPLOAD_ROOT_LABEL_OR_PATH`
- `BACKUP_OWNER`
- `INCIDENT_OWNER`
- `INCIDENT_CHANNEL_LABEL`

## No-Secret Rules

- Do not commit real `.env` files.
- Do not paste database URLs, passwords, tokens, session secrets, MFA keys, or
  cookie/auth secrets in chat, docs, PR bodies, screenshots, or logs.
- Keep generated values under ignored `.local/secrets` until copied into a
  password manager or deployment secret store.
- Share labels only, never values.

## Stack Shape

- Caddy terminates HTTPS and routes same-origin `/api/*` to the API.
- Web and API are not exposed directly.
- Postgres and Redis stay on the internal Compose network only.
- `UPLOAD_LOCAL_DIR` is mounted as a private API volume and is not served by
  Caddy or the Web app.
- The backup volume is for operator-run DB/upload backup drills only.

## Required Before Running

- Replace image placeholders with operator-built Web/API image labels.
- Configure real staging secrets only in a protected server env file or secret
  store.
- Confirm staging does not point to production DB or production upload paths.
- Confirm no real customer data is present.
- Confirm firewall allowlist or equivalent private access control where
  practical.

## Validation

Use these checks without printing secret values:

```powershell
docker compose -f deploy/staging/docker-compose.yml config
```

After operator deployment, check HTTPS, Web load, API `/health`, demo login,
upload path privacy, and backup owner/path. Treat skipped checks as not passed.

## GO/NO-GO

Official controlled pilot rehearsal remains NO-GO until prerequisites 1-7 are
operator-confirmed READY. Use demo-like data only. Real customer data remains
blocked.
