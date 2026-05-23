// RTE: Dirty-path safety gate for staff invoice UI payment review E2E fixtures.
// Boundary: test safety metadata only; does not relax payment behavior.
import { assertPaymentFixtureSafetyGate } from '../payment-e2e-fixture-factory';

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/app.module.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices-list-summary.controller.ts',
  'apps/api/src/invoices/invoices-list-summary.service.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/web/app/invoices/page.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoiceOperationalNextAction.tsx',
  'apps/web/app/invoices/InvoicePaymentHistory.tsx',
  'apps/web/app/invoices/InvoicePaymentReviewActions.tsx',
  'apps/web/app/invoices/InvoicePaymentVerifyConfirmation.tsx',
  'apps/web/app/invoices/invoice-payment-review-api-url.ts',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/invoices/invoices-list-summary.api.ts',
  'apps/web/app/invoices/InvoicePaymentSlipForm.tsx',
  'apps/web/app/invoices/InvoicePaymentInstructions.tsx',
  'apps/web/app/invoices/invoice-status.ts',
  'apps/web/e2e/helpers/invoices-api-auth/cases-auth.ts',
  'apps/web/e2e/helpers/invoices-api-auth/cases-list-summary.ts',
  'apps/web/e2e/helpers/invoices-api-auth/index.ts',
  'apps/web/e2e/helpers/invoices-api-auth/types.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/actions.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/cases.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/cleanup.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/index.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/queries.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/review-outcome.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/safety.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/setup.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/state.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/types.ts',
  'apps/web/e2e/helpers/invoices-ui-fixture/verify-confirmation.ts',
  'apps/web/e2e/helpers/invoices-ui-fixtures.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/helpers/payment-safety-gate.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue/verify-confirmation.ts',
  'apps/web/e2e/invoices/invoices-ui.spec.ts',
  'docs/agent/context-budget-rules.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
  'scripts/sec-post-write-review.ps1',
]);

export async function assertInvoicesUiFixtureSafetyGate() {
  return assertPaymentFixtureSafetyGate(ALLOWED_DIRTY_PATHS, {
    webURL: process.env.PLAYWRIGHT_BASE_URL?.trim() || 'http://localhost:3000',
    webUnreachableBlocker: 'web-login-unreachable',
  });
}
