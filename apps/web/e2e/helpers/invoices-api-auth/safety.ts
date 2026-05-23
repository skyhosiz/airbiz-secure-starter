// RTE: Invoices API auth E2E safety gate.
// Boundary: exact dirty-path and local-runtime checks only; does not broaden matching semantics.
import { getApiURL } from '../auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../safety-gate';
import { readEnv } from './credentials';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260510090000_add_payment_verification_fields',
  'prisma/migrations/20260510090000_add_payment_verification_fields/migration.sql',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices-list-summary.controller.ts',
  'apps/api/src/invoices/invoices-list-summary.service.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/loading.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/app/pay/[token]/PublicPaymentSlipForm.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/invoices/invoices-list-summary.api.ts',
  'apps/web/app/invoices/page.tsx',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/helpers/invoices-api-auth/cases-auth.ts',
  'apps/web/e2e/helpers/invoices-api-auth/cases-list-summary.ts',
  'apps/web/e2e/helpers/invoices-api-auth/index.ts',
  'apps/web/e2e/helpers/invoices-api-auth/types.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/cases.ts',
  'apps/web/e2e/helpers/payment-safety-gate.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/invoices/invoices-api-auth.spec.ts',
  'apps/web/e2e/reports/reports-service-jobs-summary.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
  'scripts/sec-post-write-review.ps1',
]);

export async function assertFixtureSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(readEnv('DATABASE_URL'), readEnv('NODE_ENV'));
  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
  }

  return null;
}
