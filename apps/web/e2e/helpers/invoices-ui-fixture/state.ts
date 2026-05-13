// RTE: Shared mutable fixture state for staff invoice UI payment review E2E.
// Boundary: test state only; does not alter app session or payment behavior.
import { expect, test } from '@playwright/test';
import type { LoginCredentials } from '../self-contained-fixtures';
import type { InvoicesUiSetupState, InvoiceUiFixture } from './types';

export const invoicesUiState: InvoicesUiSetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  accountantCredentials: null,
  technicianCredentials: null,
  primaryInvoice: null,
  rejectInvoice: null,
  otherBranchInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
};

export function setInvoicesUiSetupBlocker(reason: string): void {
  invoicesUiState.blocker = reason;
  console.warn(`[invoices-ui] skipped: ${reason}`);
}

export function skipInvoicesUiIfSetupBlocked() {
  test.skip(Boolean(invoicesUiState.blocker), invoicesUiState.blocker ?? 'invoices-ui fixture setup blocked');
}

export function getInvoicesUiFixturesOrSkip() {
  skipInvoicesUiIfSetupBlocked();
  expect(invoicesUiState.accountantCredentials, 'accountant credentials should be created by setup').not.toBeNull();
  expect(invoicesUiState.technicianCredentials, 'technician credentials should be created by setup').not.toBeNull();
  expect(invoicesUiState.primaryInvoice, 'primary invoice should be created by setup').not.toBeNull();
  expect(invoicesUiState.rejectInvoice, 'reject invoice should be created by setup').not.toBeNull();
  expect(invoicesUiState.otherBranchInvoice, 'other branch invoice should be created by setup').not.toBeNull();

  return {
    accountantCredentials: invoicesUiState.accountantCredentials as LoginCredentials,
    technicianCredentials: invoicesUiState.technicianCredentials as LoginCredentials,
    primaryInvoice: invoicesUiState.primaryInvoice as InvoiceUiFixture,
    rejectInvoice: invoicesUiState.rejectInvoice as InvoiceUiFixture,
    otherBranchInvoice: invoicesUiState.otherBranchInvoice as InvoiceUiFixture,
  };
}
