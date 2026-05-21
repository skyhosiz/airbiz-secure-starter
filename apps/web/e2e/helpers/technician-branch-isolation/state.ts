// RTE: Mutable setup state for SEC-01 technician branch-isolation E2E.
// Boundary: Playwright fixture state only; no product state.
import { expect, test } from '@playwright/test';
import type { BranchFixture, SetupState, StaffRole } from './types';
import type { LoginCredentials } from '../self-contained-fixtures';

export const technicianBranchIsolationState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchA: null,
  branchB: null,
  branchAPhoto: null,
  branchBPhoto: null,
  staffCredentials: null,
  branchATechnicianCredentials: null,
  branchBTechnicianCredentials: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdAirconUnitIds: [],
  createdJobIds: [],
};

export function setTechnicianBranchIsolationBlocker(reason: string): void {
  technicianBranchIsolationState.blocker = reason;
  console.warn(`[technician-branch-isolation] skipped: ${reason}`);
}

export function skipIfTechnicianBranchIsolationBlocked() {
  test.skip(Boolean(technicianBranchIsolationState.blocker), technicianBranchIsolationState.blocker ?? 'setup blocked');
}

function requireStateValue<T>(value: T | null, message: string) {
  expect(value, message).not.toBeNull();
  return value as T;
}

export function getTechnicianBranchIsolationFixturesOrFail() {
  skipIfTechnicianBranchIsolationBlocked();

  return {
    branchA: requireStateValue<BranchFixture>(technicianBranchIsolationState.branchA, 'Branch A fixture should exist'),
    branchB: requireStateValue<BranchFixture>(technicianBranchIsolationState.branchB, 'Branch B fixture should exist'),
    branchAPhoto: technicianBranchIsolationState.branchAPhoto,
    branchBPhoto: technicianBranchIsolationState.branchBPhoto,
    staffCredentials: requireStateValue<Record<StaffRole, LoginCredentials>>(
      technicianBranchIsolationState.staffCredentials,
      'staff credentials should exist',
    ),
    branchATechnicianCredentials: requireStateValue<LoginCredentials>(
      technicianBranchIsolationState.branchATechnicianCredentials,
      'Branch A technician credentials should exist',
    ),
    branchBTechnicianCredentials: requireStateValue<LoginCredentials>(
      technicianBranchIsolationState.branchBTechnicianCredentials,
      'Branch B technician credentials should exist',
    ),
  };
}
