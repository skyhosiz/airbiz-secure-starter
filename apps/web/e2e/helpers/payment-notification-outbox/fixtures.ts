// RTE: Fixture accessors for payment notification outbox E2E cases.
// Boundary: assertion/test helper only.
import { test } from '@playwright/test';
import { setupState } from './state';

export function getFixturesOrSkip() {
  if (setupState.blocker) {
    test.skip(true, `[payment-notification-outbox] skipped: ${setupState.blocker}`);
  }

  if (
    !setupState.ownerCredentials ||
    !setupState.branchBAccountantCredentials ||
    !setupState.linkInvoice ||
    !setupState.publicUploadInvoice ||
    !setupState.staffSubmitInvoice ||
    !setupState.verifyPayment ||
    !setupState.rejectPayment ||
    !setupState.branchBInvoice
  ) {
    test.skip(true, '[payment-notification-outbox] skipped: fixture setup unavailable');
  }

  return {
    ownerCredentials: setupState.ownerCredentials!,
    branchBAccountantCredentials: setupState.branchBAccountantCredentials!,
    linkInvoice: setupState.linkInvoice!,
    publicUploadInvoice: setupState.publicUploadInvoice!,
    staffSubmitInvoice: setupState.staffSubmitInvoice!,
    verifyPayment: setupState.verifyPayment!,
    rejectPayment: setupState.rejectPayment!,
    branchBInvoice: setupState.branchBInvoice!,
  };
}
