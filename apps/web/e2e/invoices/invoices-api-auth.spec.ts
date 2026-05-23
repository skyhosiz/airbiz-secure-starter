// RTE: Verifies invoice/payment API auth, branch scope, and manual slip verification from local/dev fixtures.
// Boundary: API proof only; does not render UI, call bank APIs, store slip files, or issue tax receipts.
import { test } from '@playwright/test';
import {
  branchAccountantCannotAccessBranchBPayments,
  cleanupInvoicesApiAuthFixtures,
  createListAndReadBranchScopedInvoice,
  listSummaryIsBoundedAndNarrow,
  markPaymentVerifiedAndInvoicePaid,
  rejectPaymentAndLeaveInvoiceIssued,
  rejectTechnicianInvoiceAccess,
  rejectUnauthenticatedInvoiceAccess,
  setupInvoicesApiAuthFixtures,
  submitPendingPaymentSlip,
} from '../helpers/invoices-api-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupInvoicesApiAuthFixtures);
test.afterAll(cleanupInvoicesApiAuthFixtures);

test('invoice API rejects unauthenticated access', async ({ request }) => {
  await rejectUnauthenticatedInvoiceAccess(request);
});

test('invoice API rejects technician role', async ({ request }) => {
  await rejectTechnicianInvoiceAccess(request);
});

test('accountant can create, list, and read a branch-scoped invoice', async ({ request }) => {
  await createListAndReadBranchScopedInvoice(request);
});

test('invoice list summary is bounded and omits full payment history', async ({ request }) => {
  await listSummaryIsBoundedAndNarrow(request);
});

test('Branch A accountant cannot read or update Branch B invoice payments', async ({ request }) => {
  await branchAccountantCannotAccessBranchBPayments(request);
});

test('payment slip submission creates a pending verification payment', async ({ request }) => {
  await submitPendingPaymentSlip(request);
});

test('payment verification marks payment verified and invoice paid', async ({ request }) => {
  await markPaymentVerifiedAndInvoicePaid(request);
});

test('payment rejection marks payment rejected and leaves invoice unpaid', async ({ request }) => {
  await rejectPaymentAndLeaveInvoiceIssued(request);
});
