// RTE: Safety gate for local/dev payment notification outbox E2E fixture setup.
// Boundary: read-only environment checks; does not mutate app state.
import { execFileSync } from 'node:child_process';
import { getApiURL } from '../auth';
import { assertAllowedDirtyPaths, assertApiReachable, getRepoRoot, requireLocalDatabaseUrl } from '../safety-gate';

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications/notification-events.controller.ts',
  'apps/api/src/notifications/notification-events-read.service.ts',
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
  'apps/web/e2e/helpers/notification-events-api-auth/assertions.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-auth.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-list.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cases-public.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/cleanup.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/fixtures.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/index.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/safety.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/setup.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/state.ts',
  'apps/web/e2e/helpers/notification-events-api-auth/types.ts',
  'apps/web/e2e/notifications/notification-events-api-auth.spec.ts',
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
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

function getExactGitStatusPaths(repoRoot: string) {
  try {
    const output = execFileSync('git', ['status', '--short', '--untracked-files=all'], {
      cwd: repoRoot,
      encoding: 'utf8',
    }).trimEnd();
    return output ? output.split(/\r?\n/).map((line) => line.slice(3).trim().replace(/\\/g, '/')) : [];
  } catch {
    return ['git-status-unavailable'];
  }
}

export async function assertFixtureSafetyGate() {
  const disallowedPaths = assertAllowedDirtyPaths(getExactGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  return (await assertApiReachable(getApiURL())) ? null : 'api-unreachable';
}
