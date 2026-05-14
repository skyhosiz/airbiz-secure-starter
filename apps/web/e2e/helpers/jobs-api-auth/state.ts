// RTE: Shared mutable fixture state for jobs API auth E2E.
// Boundary: test state only; does not alter jobs API auth behavior.
import { expect, test } from '@playwright/test';
import type { BranchFixture, SetupState } from './types';
import type { LoginCredentials } from '../self-contained-fixtures';

export const jobsApiAuthState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchA: null,
  branchB: null,
  dispatcherCredentials: null,
  technicianCredentials: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdAirconUnitIds: [],
  createdJobIds: [],
};

export function setJobsApiAuthBlocker(reason: string): void {
  jobsApiAuthState.blocker = reason;
  console.warn(`[jobs-api-auth] skipped: ${reason}`);
}

export function skipIfJobsApiAuthSetupBlocked() {
  test.skip(Boolean(jobsApiAuthState.blocker), jobsApiAuthState.blocker ?? 'jobs-api-auth fixture setup blocked');
}

function requireStateValue<T>(value: T | null, message: string) {
  expect(value, message).not.toBeNull();
  return value as T;
}

export function getJobsApiAuthFixturesOrFail() {
  skipIfJobsApiAuthSetupBlocked();

  return {
    branchA: requireStateValue<BranchFixture>(jobsApiAuthState.branchA, 'Branch A fixture should be created by spec setup'),
    branchB: requireStateValue<BranchFixture>(jobsApiAuthState.branchB, 'Branch B fixture should be created by spec setup'),
    dispatcherCredentials: requireStateValue<LoginCredentials>(
      jobsApiAuthState.dispatcherCredentials,
      'dispatcher credentials should be created by spec setup',
    ),
    technicianCredentials: requireStateValue<LoginCredentials>(
      jobsApiAuthState.technicianCredentials,
      'technician credentials should be created by spec setup',
    ),
  };
}
