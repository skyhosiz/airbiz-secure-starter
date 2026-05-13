// RTE: Shared exact dirty-path allowlist for focused invoice/payment E2E patch work.
// Boundary: test safety-gate metadata only; does not relax matching semantics or allow directory prefixes.
export const INVOICE_PAYMENT_UI_PATCH_DIRTY_PATHS = [
  'apps/web/app/invoices/InvoicePaymentReviewActions.tsx',
  'apps/web/app/invoices/create-invoice-api.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/helpers/customer-payment-happy-path-fixtures.ts',
  'apps/web/e2e/helpers/invoices-ui-fixtures.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-cleanup.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-prisma.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-safety.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-types.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-users.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-work-order.ts',
  'apps/web/e2e/helpers/payment-safety-gate.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue-fixtures.ts',
  'apps/web/e2e/helpers/safety-gate.ts',
  'apps/web/e2e/invoice-create-ui.spec.ts',
  'apps/web/e2e/invoices-ui.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
];
