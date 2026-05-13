// RTE: Shared mutable setup state for staff payment-link controls E2E.
// Boundary: local/dev test fixture bookkeeping only.
import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  technicianCredentials: null,
  invoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[staff-payment-link-controls] skipped: ${reason}`);
}
