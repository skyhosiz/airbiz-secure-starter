import { getApiURL } from '../auth';
import { assertAllowedDirtyPaths, assertApiReachable, getGitStatusPaths, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511033000_add_invoice_public_payment_token_fields',
  'prisma/migrations/20260511033000_add_invoice_public_payment_token_fields/migration.sql',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/main.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/api/src/invoices/public-payment-rate-limit.ts',
  'apps/api/src/invoices/public-invoices.controller.ts',
  'apps/api/src/invoices/public-payment-token.ts',
  'apps/web/app/pay',
  'apps/web/app/pay/',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/loading.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/app/pay/[token]/PublicPaymentSlipForm.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payments/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payments/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/payments/customer-payment-link-api.spec.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/helpers/customer-payment-link-api',
  'apps/web/e2e/helpers/customer-payment-link-api/assertions.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-access.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-public-state.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-public.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-rate-limit.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-token.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cases-upload.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/cleanup.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/credentials.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/fixtures.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/index.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/invoice-fixtures.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/prisma-types.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/queries.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/safety.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/setup.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/state.ts',
  'apps/web/e2e/helpers/customer-payment-link-api/types.ts',
  'ps/web/e2e/payments/customer-payment-link-api.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export async function assertFixtureSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  return (await assertApiReachable(getApiURL())) ? null : 'api-health-unreachable';
}
