import { expect, test } from '@playwright/test';
import type { InvoiceCreateUiSetupState, LoginCredentials } from './types';

export const setupState: InvoiceCreateUiSetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  ownerCredentials: null,
  dispatcherCredentials: null,
  createJobId: null,
  existingInvoiceJobId: null,
  existingInvoiceId: null,
  existingInvoiceNumber: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
};

export function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[invoice-create-ui] skipped: ${reason}`);
}

export function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoice-create-ui fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created by setup').not.toBeNull();
  expect(setupState.dispatcherCredentials, 'dispatcher credentials should be created by setup').not.toBeNull();
  expect(setupState.createJobId, 'create job should be created by setup').not.toBeNull();
  expect(setupState.existingInvoiceJobId, 'existing invoice job should be created by setup').not.toBeNull();
  expect(setupState.existingInvoiceNumber, 'existing invoice number should be created by setup').not.toBeNull();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    dispatcherCredentials: setupState.dispatcherCredentials as LoginCredentials,
    createJobId: setupState.createJobId as string,
    existingInvoiceJobId: setupState.existingInvoiceJobId as string,
    existingInvoiceNumber: setupState.existingInvoiceNumber as string,
  };
}
