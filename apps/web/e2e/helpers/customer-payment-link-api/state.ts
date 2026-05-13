import type { SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchA: null,
  branchB: null,
  credentials: {},
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export const OVERSIZED_SLIP_BYTES = 5 * 1024 * 1024 + 1;

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[customer-payment-link-api] skipped: ${reason}`);
}
