# Pilot Backup Restore Operator Runbook

Status: operator worksheet for controlled pilot planning only. This runbook does
not create scripts, run backup commands, run restore commands, deploy
infrastructure, inspect secrets, approve real customer data, or claim readiness.

## Purpose

Use this worksheet to record dated operator evidence for a paired PostgreSQL and
upload-root restore drill before any real customer data is used.

Real customer data remains BLOCKED and controlled pilot rehearsal remains NO-GO
until every prerequisite in `docs/pilot-rehearsal-prerequisite-audit.md` is
READY with operator/environment evidence.

## Boundaries

- Record labels, paths, checksums, dates, and proof references only.
- Keep all evidence fields blank until the operator performs the drill.
- Restore only into an isolated non-production target.
- Do not restore over pilot, production-like, or real customer data.
- Do not use this worksheet as proof that the restore drill passed.

## Why Paired Backup Is Required

PostgreSQL stores business rows and object keys. Uploaded evidence files are
stored under the upload root, including `payment-slips/` and `job-photos/`.
A database backup alone is insufficient because restored rows must still resolve
to restored files in the paired upload-root artifact.

## Ownership And Scope

- Backup owner: ____
- Restore drill owner: ____
- Operator name: ____
- Operator date: ____
- Source environment label: ____
- App commit or release label: ____
- Backup path label: ____
- Upload root label: ____

## Backup Artifacts

- PostgreSQL backup artifact label: ____
- PostgreSQL backup path label: ____
- PostgreSQL backup timestamp/checksum reference: ____
- Upload-root archive or snapshot artifact label: ____
- Upload-root archive or snapshot path label: ____
- Upload-root timestamp/checksum reference: ____
- Artifact storage access restriction proof: ____
- Backup encryption proof or access-control proof: ____

## Isolated Restore Target

- Restore target label: ____
- Restore target database label: ____
- Restore target upload-root label: ____
- Proof target is isolated from pilot/production-like data: ____
- Migration/app compatibility proof reference: ____

## Restore Sample Checks

- Core row-count proof reference, without row contents: ____
- Restored `payment-slips/` object-key sample check: ____
- Restored `job-photos/` object-key sample check: ____
- File ownership proof: ____
- File permission proof: ____
- Protected route role/branch check reference: ____
- Missing-file fail-closed check reference: ____

## Pass/Fail Criteria

PASS only when every required field above has dated operator evidence and the
PostgreSQL backup plus upload-root artifact are restored together into the
isolated target.

FAIL if any artifact is missing, any sample object key cannot resolve to a
restored file, the target is not isolated, permissions are unclear, protection
proof is missing, or any proof contains forbidden content.

## Forbidden Content

Do not paste or attach:

- secret values
- `DATABASE_URL` values
- tokens
- cookies or sessions
- credentials
- private keys
- private URLs with tokens
- raw customer evidence
- real customer data
- raw payment slip images

## Result Record

- Drill status (`NOT RUN`, `PASS`, `FAIL`, or `NEEDS FOLLOW-UP`): ____
- Follow-up actions: ____
- Evidence reviewer/date: ____
