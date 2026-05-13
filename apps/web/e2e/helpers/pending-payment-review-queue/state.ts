// RTE: Shared mutable fixture state for pending payment review queue E2E.
// Boundary: test state only; does not alter app session or payment behavior.
import { test } from '@playwright/test';
import type { PendingPaymentReviewSetupState } from './types';

export const pendingPaymentReviewQueueState: PendingPaymentReviewSetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  technicianCredentials: null,
  branchBAccountantCredentials: null,
  branchAInvoice: null,
  branchBInvoice: null,
  duplicateInvoice: null,
  amountMismatchInvoice: null,
  expiredIntentInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
  createdPaymentIntentIds: [],
};

export function setPendingPaymentReviewQueueBlocker(blocker: string) {
  pendingPaymentReviewQueueState.blocker = blocker;
}

function buildFixtureResult() {
  return {
    ownerCredentials: pendingPaymentReviewQueueState.ownerCredentials!,
    technicianCredentials: pendingPaymentReviewQueueState.technicianCredentials!,
    branchBAccountantCredentials: pendingPaymentReviewQueueState.branchBAccountantCredentials!,
    branchAInvoice: pendingPaymentReviewQueueState.branchAInvoice!,
    branchBInvoice: pendingPaymentReviewQueueState.branchBInvoice!,
    duplicateInvoice: pendingPaymentReviewQueueState.duplicateInvoice!,
    amountMismatchInvoice: pendingPaymentReviewQueueState.amountMismatchInvoice!,
    expiredIntentInvoice: pendingPaymentReviewQueueState.expiredIntentInvoice!,
  };
}

export function getPendingPaymentReviewQueueFixturesOrSkip() {
  if (pendingPaymentReviewQueueState.blocker) {
    test.skip(true, `[pending-payment-review-queue] skipped: ${pendingPaymentReviewQueueState.blocker}`);
  }

  if (
    !pendingPaymentReviewQueueState.ownerCredentials ||
    !pendingPaymentReviewQueueState.technicianCredentials ||
    !pendingPaymentReviewQueueState.branchBAccountantCredentials ||
    !pendingPaymentReviewQueueState.branchAInvoice ||
    !pendingPaymentReviewQueueState.branchBInvoice ||
    !pendingPaymentReviewQueueState.duplicateInvoice ||
    !pendingPaymentReviewQueueState.amountMismatchInvoice ||
    !pendingPaymentReviewQueueState.expiredIntentInvoice
  ) {
    test.skip(true, '[pending-payment-review-queue] skipped: fixture setup unavailable');
  }

  return buildFixtureResult();
}
