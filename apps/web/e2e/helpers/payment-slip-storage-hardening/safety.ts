// RTE: Safety gate for local/dev payment slip storage hardening E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { assertAllowedDirtyPaths, assertApiReachable, getGitStatusPaths, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';
import { recordBlocker } from './state';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/payments',
  'apps/web/e2e/payments/customer-payment-page.spec.ts',
  'apps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/helpers/payment-slip-storage-hardening',
  'apps/web/e2e/helpers/payment-slip-storage-hardening/',
  'ps/web/e2e/payments/customer-payment-page.spec.ts',
  'ps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'ps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export async function assertFixtureSafetyGate() {
  const unexpectedDirtyPaths = assertAllowedDirtyPaths(getGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);

  if (unexpectedDirtyPaths.length > 0) {
    recordBlocker(`git-status-blocked:${unexpectedDirtyPaths.join(',')}`);
    return false;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);
  if (databaseBlocker) {
    recordBlocker(databaseBlocker);
    return false;
  }

  if (!(await assertApiReachable(process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000'))) {
    recordBlocker('api-health-unreachable');
    return false;
  }

  return true;
}
