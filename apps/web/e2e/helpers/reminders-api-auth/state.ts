// RTE: Shared mutable fixture state for reminders API auth E2E.
// Boundary: test state only; does not alter app auth or reminder behavior.
import { expect } from '@playwright/test';
import type { SetupState } from './types';

export const remindersApiAuthState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  ownerCredentials: null,
  adminCredentials: null,
  technicianCredentials: null,
  branchAIssuedInvoiceId: null,
  branchAIssuedInvoiceNumber: null,
  branchAOverdueInvoiceId: null,
  branchAPaidInvoiceId: null,
  branchBInvoiceNumber: null,
  branchAUpcomingJobId: null,
  branchAMissingLineJobId: null,
  branchACompletedJobId: null,
  branchACancelledJobId: null,
  branchAEnRouteJobId: null,
  branchAInProgressJobId: null,
  branchAPastScheduledJobId: null,
  branchBJobServiceType: null,
  branchAUpcomingJobServiceType: null,
  branchAUpcomingJobLocationLabel: null,
  fullLineUserId: null,
  fullPhone: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

export function setRemindersApiAuthBlocker(reason: string): void {
  remindersApiAuthState.blocker = reason;
  console.warn(`[reminders-api-auth] skipped: ${reason}`);
}

function requireStateValue<T>(value: T | null, message: string) {
  expect(value, message).not.toBeNull();
  return value as T;
}

export function getRemindersApiAuthFixturesOrFail() {
  expect(remindersApiAuthState.blocker, 'fixture setup should not be blocked').toBeNull();

  return {
    ownerCredentials: requireStateValue(remindersApiAuthState.ownerCredentials, 'owner credentials should be created by setup'),
    adminCredentials: requireStateValue(remindersApiAuthState.adminCredentials, 'admin credentials should be created by setup'),
    technicianCredentials: requireStateValue(remindersApiAuthState.technicianCredentials, 'technician credentials should be created by setup'),
    branchAIssuedInvoiceId: requireStateValue(remindersApiAuthState.branchAIssuedInvoiceId, 'issued invoice should be created by setup'),
    branchAIssuedInvoiceNumber: requireStateValue(remindersApiAuthState.branchAIssuedInvoiceNumber, 'issued invoice number should be created by setup'),
    branchAOverdueInvoiceId: requireStateValue(remindersApiAuthState.branchAOverdueInvoiceId, 'overdue invoice should be created by setup'),
    branchAPaidInvoiceId: requireStateValue(remindersApiAuthState.branchAPaidInvoiceId, 'paid invoice should be created by setup'),
    branchBInvoiceNumber: requireStateValue(remindersApiAuthState.branchBInvoiceNumber, 'branch B invoice should be created by setup'),
    branchAUpcomingJobId: requireStateValue(remindersApiAuthState.branchAUpcomingJobId, 'upcoming job should be created by setup'),
    branchAMissingLineJobId: requireStateValue(remindersApiAuthState.branchAMissingLineJobId, 'missing-line job should be created by setup'),
    branchACompletedJobId: requireStateValue(remindersApiAuthState.branchACompletedJobId, 'completed job should be created by setup'),
    branchACancelledJobId: requireStateValue(remindersApiAuthState.branchACancelledJobId, 'cancelled job should be created by setup'),
    branchAEnRouteJobId: requireStateValue(remindersApiAuthState.branchAEnRouteJobId, 'en-route job should be created by setup'),
    branchAInProgressJobId: requireStateValue(remindersApiAuthState.branchAInProgressJobId, 'in-progress job should be created by setup'),
    branchAPastScheduledJobId: requireStateValue(remindersApiAuthState.branchAPastScheduledJobId, 'past scheduled job should be created by setup'),
    branchBJobServiceType: requireStateValue(remindersApiAuthState.branchBJobServiceType, 'branch B job service type should be created by setup'),
    branchAUpcomingJobServiceType: requireStateValue(remindersApiAuthState.branchAUpcomingJobServiceType, 'upcoming job service type should be created by setup'),
    branchAUpcomingJobLocationLabel: requireStateValue(remindersApiAuthState.branchAUpcomingJobLocationLabel, 'upcoming job location should be created by setup'),
    fullLineUserId: requireStateValue(remindersApiAuthState.fullLineUserId, 'full LINE user id should be created by setup'),
    fullPhone: requireStateValue(remindersApiAuthState.fullPhone, 'full phone should be created by setup'),
  };
}
