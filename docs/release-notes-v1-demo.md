# Airbiz Service OS v1 Demo/Portfolio Release

Candidate tag: `v1.0.0-demo`

This release is a demo/portfolio release for the Airbiz Service OS product core. It is suitable for showing the current MVP/internal-tool workflow and engineering discipline. It is not a production SaaS launch, customer-facing payment launch, or production notification launch.

## Completed Product Core

- Customer, service location, aircon unit, and job/service flow
- Job detail UI for operational review
- Create invoice from job detail
- Thai payment instructions on invoice detail
- Real payment slip upload
- Protected staff slip viewing
- Manual payment verification and rejection
- Invoice `PAID` state after staff verification
- LINE invoice and job reminder dry-run preview
- Authenticated session user as source of truth for role and branch scope
- RBAC and branch-scoped API behavior across core flows

## Validation Evidence

Known proof recorded before this release note:

- Focused invoice-create UI E2E: `4 passed, 0 failed, 0 skipped`
- Clean-tree full E2E: `94 passed`
- Context budget latest known summary: `OK=160, WARN=7, HIGH WARN=1`
- Generated E2E artifact cleanup completed:
  - `apps/web/test-results/.last-run.json` is no longer tracked
  - `apps/web/debug.log` is ignored
  - `docs/testing-runbook.md` documents local full E2E cleanup expectations

No new full E2E run is claimed by this release-note update.

## Deferred / Not Implemented

These items are intentionally not included in this demo release:

- Real outbound LINE sending
- PromptPay QR generation
- OCR slip verification
- Bank API or payment gateway integration
- Public customer payment portal
- Receipt or tax invoice flow
- Production object storage/S3
- Monitoring or deployment operations
- Production SaaS hardening

## Screenshot Status

`docs/screenshots-checklist.md` exists as the manual screenshot capture checklist.

Actual screenshot image files are not included in this release unless they are manually captured and added later. Do not present checklist filenames as existing screenshots until the image files are actually committed.

## Demo Boundary

The recommended demo story is:

```text
customer/job/service flow
-> job detail
-> create invoice from job detail
-> Thai payment instructions
-> slip upload
-> protected staff slip viewing
-> manual verification/rejection
-> paid invoice after verification
-> LINE reminder dry-run preview
```

Keep the demo wording conservative: this is a working demo-ready product core, not a finished production SaaS system.
