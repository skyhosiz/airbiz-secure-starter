// RTE: Dirty-path safety gate for pending payment review queue E2E fixtures.
// Boundary: test safety metadata only; does not relax payment behavior.
import { assertPaymentFixtureSafetyGate } from '../payment-e2e-fixture-factory';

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
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue',
  'apps/web/e2e/helpers/payment-safety-gate.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/assertions.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/cleanup.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/index.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/invoice-fixtures.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/queries.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/safety.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/setup.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/state.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/types.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue-fixtures.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/agent/context-budget-rules.md',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

export async function assertPendingPaymentReviewQueueSafetyGate() {
  return assertPaymentFixtureSafetyGate(ALLOWED_DIRTY_PATHS, {
    apiUnreachableBlocker: 'api-unreachable',
    webUnreachableBlocker: 'web-unreachable',
  });
}
