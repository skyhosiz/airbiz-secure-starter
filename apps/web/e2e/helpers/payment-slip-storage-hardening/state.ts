// RTE: Shared mutable setup state for payment slip storage hardening E2E.
// Boundary: local/dev test fixture bookkeeping only.
import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchId: null,
  ownerCredentials: null,
  staffInvoice: null,
  publicInvoice: null,
  rejectedInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function recordBlocker(reason: string) {
  setupState.blocker = setupState.blocker ?? reason;
  console.warn(`[payment-slip-storage-hardening] skipped: ${reason}`);
}
