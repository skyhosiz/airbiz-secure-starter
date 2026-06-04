# Controlled Pilot Rehearsal Prerequisite Audit

Status: docs-only prerequisite audit artifact. This file does not run the
official controlled pilot rehearsal and does not approve real customer data,
staging readiness, pilot readiness, production readiness, or official proof.

## Boundaries

- Use demo-like data only until every prerequisite below is READY.
- Do not put secrets, cookies, sessions, tokens, database URLs, raw customer
  evidence, credentials, private keys, or real customer data in this file.
- Local E2E proof remains local-only proof. It is not official staging proof or
  controlled pilot rehearsal proof.
- Real customer data remains BLOCKED.
- Official controlled pilot rehearsal remains NO-GO until prerequisites 1-7 all
  have operator/environment READY confirmation.

## Status Legend

- READY: operator/environment evidence exists and is linked or summarized here.
- NEEDS OPERATOR CONFIRMATION: policy/runbook exists, but operator evidence is
  not recorded yet.
- NOT READY: prerequisite cannot be confirmed from current repo evidence.

## Prerequisite Checklist

| # | Prerequisite | Current status | Evidence/source references |
| --- | --- | --- | --- |
| 1 | Private staging URL and restricted access | NOT READY | `docs/status/current-status.md:15-16`, `docs/status/current-status.md:81`, `docs/pilot-staging-smoke-checklist.md:8`, `docs/pilot-deployment-gate.md:15-22` |
| 2 | HTTPS/TLS proof for the staging URL | NOT READY | `docs/pilot-staging-smoke-checklist.md:9`, `docs/pilot-deployment-gate.md:29-30`, `docs/pilot-secrets-env-gate.md:69-70`, `docs/local-rehearsal-prep-checklist.md:31-34` |
| 3 | Demo/real-data separation evidence | NEEDS OPERATOR CONFIRMATION | `docs/status/current-status.md:81-83`, `docs/pilot-staging-smoke-checklist.md:10`, `docs/pilot-secrets-env-gate.md:8-10`, `docs/pilot-backup-restore-gate.md:49-54` |
| 4 | Role account confirmation for OWNER/ADMIN, DISPATCHER, ACCOUNTANT, TECHNICIAN | NEEDS OPERATOR CONFIRMATION | `docs/pilot-staging-smoke-checklist.md:18-24`, `docs/pilot-operator-guide.md:7-13`, `docs/03-permissions-matrix.md:4-21` |
| 5 | Backup/restore owner, path, and restore drill result | NEEDS OPERATOR CONFIRMATION | `docs/status/current-status.md:82-83`, `docs/pilot-backup-restore-gate.md:9-11`, `docs/pilot-backup-restore-gate.md:25-45`, `docs/pilot-backup-restore-runbook.md`, `docs/02-security-baseline.md:10`, `docs/08-release-acceptance-checklist.md:77` |
| 6 | Upload storage owner, path, backup coupling, and restore proof | NEEDS OPERATOR CONFIRMATION | `docs/pilot-upload-storage-gate.md:11-17`, `docs/pilot-upload-storage-gate.md:23-31`, `docs/pilot-upload-storage-gate.md:56-65`, `docs/pilot-backup-restore-gate.md:69-77`, `docs/pilot-backup-restore-runbook.md` |
| 7 | Incident owner, response path, and channel | NEEDS OPERATOR CONFIRMATION | `docs/status/current-status.md:82`, `docs/pilot-staging-smoke-checklist.md:78-92`, `docs/pilot-monitoring-incident-gate.md:39-46`, `docs/05-project-constitution.md:55-56` |

## Operator Evidence Blanks

Fill these blanks with labels, paths, dates, and evidence references only. Do
not paste secret values, private URLs with tokens, real customer data, cookies,
sessions, database URLs, credentials, private keys, or raw payment evidence.

| # | Required operator evidence | Operator fill-in |
| --- | --- | --- |
| 1 | Private staging URL and access restriction | URL/host label: ____; access control: ____; proof reference: ____; operator/date: ____ |
| 2 | HTTPS/TLS proof | certificate/HTTPS check reference: ____; `NODE_ENV` and secure-cookie implication reviewed: ____; operator/date: ____ |
| 3 | Demo/real-data separation | staging DB label: ____; upload root label: ____; demo/real-data separation evidence: ____; operator/date: ____ |
| 4 | Role accounts | OWNER/ADMIN confirmed: ____; DISPATCHER confirmed: ____; ACCOUNTANT confirmed: ____; TECHNICIAN confirmed: ____; operator/date: ____ |
| 5 | Backup/restore | owner: ____; backup path label: ____; isolated restore target: ____; drill result reference: ____; operator/date: ____ |
| 6 | Upload storage | owner: ____; upload root/storage path label: ____; backup coupling proof: ____; restore file proof: ____; operator/date: ____ |
| 7 | Incident path | incident owner: ____; channel label: ____; SEV-1/SEV-2 response path: ____; operator/date: ____ |

Additional evidence required for prerequisites 5 and 6:

- upload root label/name: ____
- proof upload root is outside the repository and build output: ____
- deploy, restart, and container-replacement persistence proof: ____
- paired backup artifact labels: PostgreSQL dump ____; upload root archive or
  snapshot ____
- restore target label: ____
- restored `payment-slips/` object-key sample check: ____
- restored `job-photos/` object-key sample check: ____
- file ownership and permission proof: ____
- backup encryption or access-restriction proof: ____
- pass/fail criteria: PASS only when every field above has dated operator
  evidence; FAIL if any required proof is missing, unverifiable, or contains
  prohibited secret or customer data.

Additional evidence required for prerequisites 1, 2, and 3:

Use `docs/pilot-secrets-env-gate.md` as the detailed env/CORS/cookie preflight
checklist. Record labels and proof references only.

- pilot Web origin label: ____; pilot API origin label: ____
- CORS allowlist decision/proof reference: ____
- HTTPS/TLS proof reference: ____; secure-cookie production implication
  reviewed: ____
- staging DB label: ____; pilot DB label: ____
- staging upload root label: ____; pilot upload root label: ____
- secret manager or protected server env storage proof: ____
- no-secret-values review for docs/logs/screenshots: ____
- operator/date: ____
- pass/fail criteria: PASS only when every field above has dated operator
  evidence; FAIL if any required proof is missing, unverifiable, or contains
  secret values, `DATABASE_URL`, tokens, cookies, credentials, private keys,
  private URLs with tokens, screenshots containing secrets, or real customer
  data.

## Readiness Rule

The official controlled pilot rehearsal can start only after all seven
prerequisites are updated to READY with operator/environment evidence. Any
missing, skipped, or unclear prerequisite keeps the rehearsal NO-GO and keeps
real customer data BLOCKED.
