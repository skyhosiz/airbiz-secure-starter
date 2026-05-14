// RTE: Shared invoices API auth E2E fixture state.
// Boundary: test state and skip/assert helpers only.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import type { BranchFixture, SetupState } from './types';

export const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchA: null,
  branchB: null,
  accountantCredentials: null,
  technicianCredentials: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
  primaryInvoiceId: null,
  primaryPaymentId: null,
};

export function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[invoices-api-auth] skipped: ${reason}`);
}

export function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoices-api-auth fixture setup blocked');
}

export function getFixturesOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.branchA, 'Branch A fixture should be created by spec setup').not.toBeNull();
  expect(setupState.branchB, 'Branch B fixture should be created by spec setup').not.toBeNull();
  expect(setupState.accountantCredentials, 'accountant credentials should be created by spec setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by spec setup').not.toBeNull();

  return {
    branchA: setupState.branchA as BranchFixture,
    branchB: setupState.branchB as BranchFixture,
    accountantCredentials: setupState.accountantCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
  };
}
