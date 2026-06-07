// RTE: Safety gate for local/dev customer payment page E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { getApiURL } from '../auth';
import { assertAllowedDirtyPaths, assertApiReachable, assertWebReachable, getGitStatusPaths, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/loading.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/app/pay/[token]/PublicPaymentEvidenceNote.tsx',
  'apps/web/app/pay/[token]/PublicPaymentSlipForm.tsx',
  'apps/web/app/invoices/InvoicePaymentDecisionNote.tsx',
  'apps/web/app/invoices/InvoiceOperationalNextAction.tsx',
  'apps/web/app/invoices/InvoicePaymentHistory.tsx',
  'apps/web/app/invoices/InvoicePaymentInstructions.tsx',
  'apps/web/app/invoices/InvoicePaymentReviewActions.tsx',
  'apps/web/app/invoices/InvoicePaymentReviewResultMessage.tsx',
  'apps/web/app/invoices/InvoicePaymentSlipForm.tsx',
  'apps/web/app/invoices/InvoicePaymentVerifyConfirmation.tsx',
  'apps/web/app/invoices/invoice-status.ts',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments/review/PendingPaymentReviewGuidance.tsx',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/payments/customer-payment-page.spec.ts',
  'apps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/helpers/customer-payment-page/assertions.ts',
  'apps/web/e2e/helpers/customer-payment-page/cases-invalid-tokens.ts',
  'apps/web/e2e/helpers/customer-payment-page/cases-page.ts',
  'apps/web/e2e/helpers/customer-payment-page/cases-upload.ts',
  'apps/web/e2e/helpers/customer-payment-page/cases-validation.ts',
  'apps/web/e2e/helpers/customer-payment-page/cleanup.ts',
  'apps/web/e2e/helpers/customer-payment-page/constants.ts',
  'apps/web/e2e/helpers/customer-payment-page/credentials.ts',
  'apps/web/e2e/helpers/customer-payment-page/fixtures.ts',
  'apps/web/e2e/helpers/customer-payment-page/index.ts',
  'apps/web/e2e/helpers/customer-payment-page/invoice-fixtures.ts',
  'apps/web/e2e/helpers/customer-payment-page/payment-links.ts',
  'apps/web/e2e/helpers/customer-payment-page/prisma-types.ts',
  'apps/web/e2e/helpers/customer-payment-page/queries.ts',
  'apps/web/e2e/helpers/customer-payment-page/safety.ts',
  'apps/web/e2e/helpers/customer-payment-page/setup.ts',
  'apps/web/e2e/helpers/customer-payment-page/state.ts',
  'apps/web/e2e/helpers/customer-payment-page/types.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/cases.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/review-outcome.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/safety.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/post-action-guidance.ts',
  'apps/web/e2e/invoices/invoices-ui.spec.ts',
  'apps/web/e2e/payments/customer-payment-happy-path.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export async function assertFixtureSafetyGate() {
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-health-unreachable';
  }

  return (await assertWebReachable(process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000')) ? null : 'web-health-unreachable';
}
