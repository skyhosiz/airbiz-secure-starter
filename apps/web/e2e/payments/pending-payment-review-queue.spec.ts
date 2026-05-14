// RTE: Verifies the staff-only pending payment review queue for uploaded slip evidence.
// Boundary: Staff queue proof only; does not add direct verify/reject actions, public slip viewing, auto-paid behavior, QR, OCR, LINE, or bank integrations.
import { test } from '@playwright/test';
import {
  authorizedStaffCanAccessBranchScopedPendingEvidence,
  branchScopedStaffCannotSeeAnotherBranchPendingPayment,
  cleanupPendingPaymentReviewQueueFixtures,
  publicAndDisallowedUsersCannotAccessQueue,
  queueLinksToInvoiceDetailReviewPath,
  queueSurfacesOperationalFlags,
  setupPendingPaymentReviewQueueFixtures,
} from '../helpers/pending-payment-review-queue-fixtures';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupPendingPaymentReviewQueueFixtures();
});

test.afterAll(async () => {
  await cleanupPendingPaymentReviewQueueFixtures();
});

test(
  'authorized staff can access pending review queue and sees branch-scoped pending evidence only',
  async ({ page, context, request }) =>
    authorizedStaffCanAccessBranchScopedPendingEvidence({ page, context, request }),
);

test(
  'queue surfaces display-only operational flags while payment state remains manual-review first',
  async ({ page, context, request }) => queueSurfacesOperationalFlags({ page, context, request }),
);

test(
  'queue links to invoice detail where existing verify/reject controls remain the review path',
  async ({ page, context, request }) => queueLinksToInvoiceDetailReviewPath({ page, context, request }),
);

test('public and disallowed users cannot access the pending review queue or protected slip file', async ({ page, context, request }) =>
  publicAndDisallowedUsersCannotAccessQueue({ page, context, request }),
);

test('branch-scoped staff cannot see another branch pending payment', async ({ page, context, request }) =>
  branchScopedStaffCannotSeeAnotherBranchPendingPayment({ page, context, request }),
);
