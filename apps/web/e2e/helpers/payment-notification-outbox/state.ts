// RTE: Mutable fixture state for the serial payment notification outbox E2E spec.
// Boundary: tracks test fixture ids only; no product behavior.
import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  branchBAccountantCredentials: null,
  linkInvoice: null,
  publicUploadInvoice: null,
  staffSubmitInvoice: null,
  verifyPayment: null,
  rejectPayment: null,
  branchBInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[payment-notification-outbox] skipped: ${reason}`);
}
