# Pilot Upload Storage Gate

Status: decision checklist for controlled pilot planning only.

This gate documents the minimum storage decision before real payment slips or
job photos are accepted in a pilot environment. It does not implement object
storage, change upload behavior, or change access control.

## Current Model

- `UPLOAD_LOCAL_DIR` is the shared local upload root.
- Payment slip files are stored under `payment-slips/...`.
- `Payment.slipObjectKey` stores the payment slip object key in the database.
- Job photo files are stored under `job-photos/...`.
- `JobPhoto.objectKey` stores the job photo object key in the database.
- Raw files are not stored in PostgreSQL.
- A database backup alone is not enough to restore uploaded evidence.

## Pilot Decision

For the first controlled pilot, a persistent private local volume is acceptable
only if the operator can prove all of these conditions:

- the upload root is outside the repository
- the upload root is not served as a public static folder
- the volume survives deploys, restarts, and app container replacement
- PostgreSQL and the upload root are backed up as one recovery set
- restore testing verifies both database rows and referenced files
- backups include both `payment-slips/` and `job-photos/`
- restore ownership and file permissions are documented
- backup storage is encrypted or access-restricted

If these conditions cannot be met, do not use real pilot uploads yet. Choose a
private object storage adapter in a separate approved implementation slice.

## Operator Evidence Checklist

Status: NOT READY until operator evidence is recorded.

Record labels and proof references only. Do not paste secret values,
`DATABASE_URL`, tokens, credentials, private keys, raw customer data, or real
payment evidence into docs.

- upload root label/name: ____
- proof upload root is outside the repo and build output: ____
- deploy, restart, and container-replacement persistence proof: ____
- paired backup artifact labels: PostgreSQL dump ____; upload root archive or
  snapshot ____
- restore target label: ____
- restored `payment-slips/` object-key sample check: ____
- restored `job-photos/` object-key sample check: ____
- file ownership and permission proof: ____
- backup encryption or access-restriction proof: ____
- pass/fail criteria: PASS only when all fields above have dated operator
  evidence; FAIL if any field is missing, unverifiable, or exposes secrets.

## Access Control

- Uploaded evidence must remain private by default.
- Staff slip viewing must stay behind authenticated, scoped API routes.
- Technician job photo viewing must stay behind authenticated, scoped API
  routes.
- The upload root must not be exposed through web static hosting.
- Public `/pay/[token]` may upload slip evidence by token, but it must not
  list files, reveal staff invoice data, or use staff cookies.
- Object keys and filesystem paths should not be exposed in public responses.

## Header Notes

- Payment slip viewing was verified during discovery as guarded and sending
  `Cache-Control: no-store` plus `X-Content-Type-Options: nosniff`.
- Technician photo viewing was verified during discovery as guarded and sending
  `Cache-Control: no-store`.
- Discovery did not confirm `nosniff` on the technician photo route. Review that
  in a separate behavior-hardening slice before real-data pilot if required.

## Restore Drill

Before live pilot data, run a manual restore drill:

- create a small pilot-like slip upload and job photo upload
- record their database IDs and object keys in an operator-only note
- back up PostgreSQL and the upload root together
- restore into a separate environment
- verify the restored rows still resolve to real files
- verify protected file routes still enforce role and branch scope
- verify missing files fail closed without marking invoices paid

## Do Not Claim Yet

- production object storage exists
- signed URLs exist
- public bucket or CDN media serving is enabled
- antivirus scanning exists
- EXIF stripping exists
- upload deletion lifecycle is finalized
- storage migration tooling exists
- uploaded slip evidence proves payment
- payment can be auto-verified from files

## Next Safest Step

Choose one path before real-data pilot:

- document and rehearse the local-volume backup/restore operating procedure, or
- design a private object storage implementation slice with explicit access,
  backup, and migration rules.
