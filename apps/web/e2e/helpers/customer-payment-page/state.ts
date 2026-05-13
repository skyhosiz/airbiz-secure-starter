// RTE: Mutable fixture state for customer payment page E2E.
// Boundary: test lifecycle state only; no product behavior.
import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchId: null,
  ownerCredentials: null,
  primaryInvoice: null,
  validationInvoice: null,
  expiredToken: null,
  revokedToken: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[customer-payment-page] skipped: ${reason}`);
}
