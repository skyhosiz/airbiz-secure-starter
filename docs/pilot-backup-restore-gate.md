# Pilot Backup And Restore Gate

Status: decision runbook for controlled pilot planning only. This document does
not create backup scripts, run restore commands, deploy infrastructure, or
change runtime behavior.

## Decision

Before any real customer data is used, Airbiz must prove a restore drill for
both PostgreSQL data and upload evidence storage. A database dump alone is not
enough because payment slips and job photos are stored as files under
`UPLOAD_LOCAL_DIR` while the database stores object keys.

## Backup Scope

- PostgreSQL database identified by the pilot `DATABASE_URL`.
- Prisma migration history and app version represented by the deployed repo
  commit.
- Upload storage root from `UPLOAD_LOCAL_DIR`.
- Required upload subtrees include `payment-slips/` and `job-photos/`.
- Backup logs may record timestamps, artifact names, sizes, and checksums.
- Backup logs must not print secrets, database URLs, cookies, sessions, tokens,
  passwords, MFA secrets, recovery codes, or raw customer payment evidence.

## Restore Drill Target

- Restore only into an isolated drill database and isolated upload directory.
- Never restore directly over pilot, production-like, or real customer data.
- Use distinct env names or host labels so operators can see the restore target.
- Treat a restore that has not been tested as untrusted.

## Minimum Drill Checks

- The restore command completes without exposing secret values.
- The restored database is reachable through a non-production `DATABASE_URL`.
- Migration state is compatible with the deployed application commit.
- Core row counts are recorded for Branch, User, Customer, Job, Invoice, Payment,
  PaymentIntent, NotificationEvent, and AuditLog without printing row contents.
- A sample stored `payment-slips/` object key resolves to a file in the restored
  upload directory.
- A sample stored `job-photos/` object key resolves to a file in the restored
  upload directory.
- Login and role/branch checks are run only against the isolated restore target.
- The drill result records date, operator, source environment, restore target,
  pass/fail status, and follow-up actions.

## Operator Evidence Checklist

Status: NOT READY until an isolated restore drill records operator evidence.

Use labels and references only. Do not paste secret values, `DATABASE_URL`,
tokens, credentials, private keys, raw customer data, or real payment evidence
into docs.

- PostgreSQL dump artifact label: ____
- upload root archive or snapshot artifact label: ____
- restore target label: ____
- restored `payment-slips/` object-key sample check: ____
- restored `job-photos/` object-key sample check: ____
- upload root ownership and file-permission proof: ____
- backup encryption or access-restriction proof: ____
- pass/fail criteria: PASS only when the database dump and upload-root artifact
  are restored together and both sample object keys resolve to files in the
  isolated target; FAIL if either artifact, sample check, permission proof, or
  protection proof is missing.

## Data Separation Rules

- Keep local, test, demo, pilot, and real-data databases separate.
- Keep local, test, demo, pilot, and real-data upload roots separate.
- Do not run `seed-dev-users` against production or real-data databases.
- Do not mix demo customers, seed users, or screenshot data into pilot data.
- `bootstrap-owner` remains an operator recovery/bootstrap tool and must keep
  its production confirmation guard.
- Any exported sample for support or screenshots must be scrubbed before leaving
  the controlled environment.

## Secrets And Artifact Handling

- Store backup artifacts outside the git repository.
- Store secrets only in a protected server env file or deployment secret manager.
- Do not include `.env`, secret manager exports, session cookies, or API tokens
  in backup bundles intended for drill review.
- Protect backup artifacts with access control and encryption appropriate to the
  pilot host.
- Keep backup artifacts separate from the primary host or volume when practical.
- Define retention before real data; do not keep unbounded copies.

## Upload Storage Implications

- If controlled pilot uses persistent local volume storage, the volume backup is
  part of the required backup set.
- If upload evidence cannot be backed up and restored reliably, choose object
  storage before real customer data.
- A restored database with missing upload files is not a successful restore.
- A restored upload directory without matching database object keys is not a
  successful restore.

## Do Not Claim Yet

- Do not claim real-data readiness until a restore drill has passed.
- Do not claim backup safety from scheduled backup configuration alone.
- Do not claim slip/photo evidence durability unless file restore is verified.
- Do not claim production SaaS readiness, public registration, payment gateway,
  OCR, bank API, auto-paid behavior, or real LINE sending.

## Next Gate

Use `docs/pilot-backup-restore-runbook.md` to record labels and proof
references for the manual operator drill. A backup/restore verification script,
if needed, remains a separate approved implementation slice.
