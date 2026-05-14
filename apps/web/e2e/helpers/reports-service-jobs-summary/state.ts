// RTE: Shared mutable fixture state for service jobs summary E2E.
// Boundary: test state only; does not alter report auth or report behavior.
import { expect, test } from '@playwright/test';
import type { BranchFixture, SetupState } from './types';

export const reportsServiceJobsSummaryState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  fixture: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdAirconUnitIds: [],
  createdJobIds: [],
};

export function setReportsServiceJobsSummaryBlocker(reason: string): void {
  reportsServiceJobsSummaryState.blocker = reason;
  console.warn(`[reports-service-jobs-summary] skipped: ${reason}`);
}

export function skipIfReportsServiceJobsSummaryBlocked() {
  test.skip(
    Boolean(reportsServiceJobsSummaryState.blocker),
    reportsServiceJobsSummaryState.blocker ?? 'reports fixture setup blocked',
  );
}

export function getReportsServiceJobsSummaryFixtureOrFail() {
  skipIfReportsServiceJobsSummaryBlocked();
  expect(reportsServiceJobsSummaryState.fixture, 'report fixture should be created by spec setup').not.toBeNull();

  return reportsServiceJobsSummaryState.fixture as BranchFixture;
}
