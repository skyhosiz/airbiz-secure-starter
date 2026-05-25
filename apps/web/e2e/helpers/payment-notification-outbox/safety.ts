// RTE: Safety gate for local/dev payment notification outbox E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { getApiURL } from '../auth';
import { assertAllowedDirtyPaths, assertApiReachable, getGitStatusPaths, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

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
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/payments/payment-notification-outbox.spec.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/helpers/payment-notification-outbox',
  'apps/web/e2e/helpers/payment-notification-outbox/',
  'apps/web/e2e/helpers/payment-notification-outbox/assertions.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-branch-scope.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-link-lifecycle.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-public-upload.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-race.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-reject.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-staff-submit.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cases-verify.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/cleanup.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/credentials.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/fixtures.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/index.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/invoice-fixtures.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/payment-fixtures.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/prisma-types.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/queries.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/safety.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/setup.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/state.ts',
  'apps/web/e2e/helpers/payment-notification-outbox/types.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payments/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/payments/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'ps/web/e2e/payments/customer-payment-link-api.spec.ts',
  'ps/web/e2e/payments/payment-intent-foundation.spec.ts',
  'ps/web/e2e/payments/payment-notification-outbox.spec.ts',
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

  return (await assertApiReachable(getApiURL())) ? null : 'api-unreachable';
}
