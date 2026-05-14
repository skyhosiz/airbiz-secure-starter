// RTE: Safety gate for local/dev staff payment-link controls E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { getApiURL } from '../auth';
import { assertAllowedDirtyPaths, assertApiReachable, assertWebReachable, getGitStatusPaths, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/payments',
  'apps/web/e2e/payments/customer-payment-page.spec.ts',
  'apps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/helpers/staff-payment-link-controls',
  'apps/web/e2e/helpers/staff-payment-link-controls/',
  'ps/web/e2e/payments/customer-payment-page.spec.ts',
  'ps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'ps/web/e2e/payments/staff-payment-link-controls.spec.ts',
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
