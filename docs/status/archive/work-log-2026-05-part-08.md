# Work Log Archive 2026-05

## 2026-05-17 - PT-4 payment review queue guidance

- Added PT-4 staff-facing payment review queue guidance and post-review result guidance without API, DB, schema, payment transition, auth, or RBAC changes. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 96

- Synced current status to PR #96 squash baseline `924027e Add payment review queue guidance`. PT-1 through PT-4 are merged; local rehearsal preparation discovery is recommended but not started. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-18 - OD-1 dashboard next actions

- Added dashboard next-action guidance linking staff to jobs, unassigned jobs, payment review, invoices, and service jobs summary. This is UI/navigation guidance only; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 98

- Synced current status to PR #98 squash baseline `7581f72 Add dashboard next actions`. OD-1 is merged, PT-1 through PT-4 remain completed, official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, VPS/staging remains deferred due to no budget, and next work is not started yet.

## 2026-05-18 - Local rehearsal prep checklist

- Added `docs/local-rehearsal-prep-checklist.md` for local demo-like rehearsal preparation only. Local proof is not official staging/pilot proof; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 100

- Synced current status after PR #100 merge. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-1 technician job next steps guidance

- Added technician job next-step guidance as UI/status-copy only. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 102

- Synced current status to PR #102 squash baseline `c5f43be Add technician job next steps guidance`. TJF-1 is merged; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-2 technician completion evidence guidance

- Added display-only completion evidence guidance when technicians select COMPLETED. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - TJF-3 technician photo evidence upload clarity

- Clarified technician job photo upload and photo list copy as display-only job-site evidence guidance. Focused technician E2E proof from user shell: 3 passed, 0 failed, 0 skipped. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-18 - Current status sync after PR 105

- Synced current status to PR #105 squash baseline `55aaedf Clarify technician job photo evidence upload`. TJF-3 is merged; next work is not started yet. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-18 - TJF-4 technician post-completion guidance

- Added display-only technician post-completion guidance for completed jobs and evidence review. Focused technician E2E proof from user shell: 2 passed, 0 failed, 0 skipped. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - JOF-1 job operational next action guidance

- Added display-only job operational next-action guidance on job detail using existing job status, technician assignment, invoice state, evidence counts, and user capability. Focused E2E proof from user shell: 5 passed, 0 failed, 0 skipped. Full E2E is not claimed. No API, DB, schema, job transition, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 108

- Synced current status to PR #108 squash baseline `86408c9 Add job operational next actions`. JOF-1 is merged; next work is not started yet. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, and VPS/staging remains deferred due to no budget.

## 2026-05-19 - CSL-1 customer service-location flow guidance

- Added display-only customer detail next-action guidance for customer -> service location -> job flow. Focused customer E2E proof from user shell: 1 passed, 0 failed, 0 skipped. No API, DB, schema, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 110

- Synced current status to PR #110 squash baseline `4c1b94e Add customer service-location flow guidance`. CSL-1 is merged; full local Playwright proof from user shell is 136 passed, 0 failed, 0 skipped as local-only proof. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - INV-1 invoice operational next actions

- Added display-only invoice operational next-action guidance on invoice detail. Focused invoice E2E proof from user shell: 8 passed (4.6s), 0 failed, 0 skipped. No API, DB, schema, payment transition, auth/RBAC, branch ownership, VPS/staging/deploy, LINE/OCR/payment gateway/bank API, auto-paid, or auto-reconcile behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-19 - Current status sync after PR 112

- Synced current status to PR #112 squash baseline `cf40b3a Add invoice operational next actions`. INV-1 is merged; full local Playwright proof from user shell remains 136 passed, 0 failed, 0 skipped as local-only proof. Official controlled pilot rehearsal remains NO-GO, real customer data remains BLOCKED, VPS/staging remains deferred due to no budget, and next work has not started.

## 2026-05-20 - ROP-1 service jobs report guidance

- Added service jobs report operational guidance. Focused reports E2E proof from user shell: 6 passed (3.5s), 0 failed, 0 skipped. No API, DB, auth/RBAC, payment transition, or job transition behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Job detail readonly E2E assertion fix

- Tightened the job detail readonly technician name assertion to exact text to avoid duplicate copy matches. Focused job detail E2E proof from user shell: 2 passed (1.9s), 0 failed, 0 skipped. Full local Playwright proof from user shell: 138 passed (1.2m), 0 failed, 0 skipped as local-only proof. No application code, API, DB, auth/RBAC, payment transition, or job transition behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - Current status sync after readonly assertion fix

- Synced `docs/status/current-status.md` to baseline `f412757 Fix job detail readonly technician assertion` and recorded PERF-1 Heavy List Pages Performance Discovery as the next read-only Scout slice. This is status-only; official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.

## 2026-05-20 - PERF-1A dashboard summary

- Added a bounded read-only dashboard summary endpoint and updated `/dashboard` SSR to use `GET /jobs/dashboard-summary` instead of fetching the full jobs list. Focused dashboard E2E proof from user shell: 1 passed (3.8s), 0 failed, 0 skipped. Local static proof completed for diff check, line-limit report-only, context-budget report-only, web TypeScript, API build, and auto-cleanup report-only. No DB/schema, payment transition, job state transition, real integration, official rehearsal, or real customer data behavior changed. Official controlled pilot rehearsal remains NO-GO and real customer data remains BLOCKED.
