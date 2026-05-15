# Pilot Rehearsal Result Template

Status: controlled pilot rehearsal record template only. Use demo-like data
only. This template does not approve real customer data or production launch.

## Rehearsal Header

- Rehearsal date/time:
- Environment URL:
- Git HEAD:
- Operator:
- Observer/reviewer:
- Demo-like data set:
- Branches tested:
- Roles tested:

## Environment Confirmation

- Private staging URL confirmed: pass/fail/skipped
- HTTPS confirmed: pass/fail/skipped
- Demo/real-data separation confirmed: pass/fail/skipped
- Required env names checked without printing values: pass/fail/skipped
- Upload root confirmed separate from local/demo: pass/fail/skipped
- Incident owner/path confirmed: pass/fail/skipped

## Smoke Results

| Area | Pass | Fail | Skipped | Evidence/notes |
| --- | --- | --- | --- | --- |
| Login and RBAC |  |  |  |  |
| Branch scope |  |  |  |  |
| Customer and job |  |  |  |  |
| Invoice |  |  |  |  |
| Public `/pay/[token]` |  |  |  |  |
| Slip upload |  |  |  |  |
| Staff verify |  |  |  |  |
| Staff reject |  |  |  |  |
| Dashboard/report |  |  |  |  |
| Backup gate acknowledgement |  |  |  |  |
| Upload storage gate acknowledgement |  |  |  |  |
| Incident gate acknowledgement |  |  |  |  |

## Payment State Result

- Slip upload left invoice pending verification: pass/fail/skipped
- Verify changed invoice to `PAID` only after staff confirmation: pass/fail/skipped
- Reject kept invoice unpaid or issued: pass/fail/skipped
- Uncertain payment stayed manual review first: pass/fail/skipped
- Notes:

## Upload And Storage Result

- Payment slip object was viewable only through protected staff route: pass/fail/skipped
- Job photo evidence remained scoped to the allowed technician/staff route: pass/fail/skipped
- No uploaded slip/photo was missing during checks: pass/fail/skipped
- Backup/restore owner understood DB plus upload root coupling: pass/fail/skipped
- Notes:

## Stop Conditions

Stop the rehearsal if any item is yes.

- RBAC wrong: yes/no
- Branch scope wrong: yes/no
- Payment state wrong: yes/no
- Secret, cookie, session, token, database URL, or raw evidence leak: yes/no
- Skipped test or skipped smoke counted as pass: yes/no
- Backup/restore ownership unclear: yes/no
- Upload, slip, or photo missing: yes/no
- Public token page exposed staff-only data: yes/no
- Incident owner/path unknown: yes/no

## Follow-Up

- Stop condition triggered: yes/no
- Follow-up actions:
- Owner:
- Due date:
- Rehearsal result: pass/fail/blocked
- Approval for real-data pilot: no
- Approval reviewer:
- Reviewer notes:

## Do Not Claim

- Do not claim production readiness.
- Do not claim real customer data approval.
- Do not claim full E2E passed unless actual output exists.
- Do not claim real LINE, OCR, gateway, bank API, auto-paid, or public signup.
