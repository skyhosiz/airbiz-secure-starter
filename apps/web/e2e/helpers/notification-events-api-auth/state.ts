// RTE: Mutable fixture state for notification events read API E2E.
// Boundary: tracks local/dev fixture ids only; no product behavior.
import { test } from '@playwright/test';
import type { SetupState } from './types';

export const notificationEventsApiAuthState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  adminCredentials: null,
  technicianCredentials: null,
  accountantCredentials: null,
  branchAEvent: null,
  branchAOldEvent: null,
  branchBEvent: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdEventIds: [],
};

export function setNotificationEventsApiAuthBlocker(reason: string) {
  notificationEventsApiAuthState.blocker = reason;
  console.warn(`[notification-events-api-auth] skipped: ${reason}`);
}

export function getNotificationEventsApiAuthFixturesOrSkip() {
  const state = notificationEventsApiAuthState;

  if (state.blocker) {
    test.skip(true, `[notification-events-api-auth] skipped: ${state.blocker}`);
  }

  if (
    !state.ownerCredentials ||
    !state.adminCredentials ||
    !state.technicianCredentials ||
    !state.accountantCredentials ||
    !state.branchAEvent ||
    !state.branchAOldEvent ||
    !state.branchBEvent
  ) {
    test.skip(true, '[notification-events-api-auth] skipped: fixture setup unavailable');
  }

  return {
    ownerCredentials: state.ownerCredentials!,
    adminCredentials: state.adminCredentials!,
    technicianCredentials: state.technicianCredentials!,
    accountantCredentials: state.accountantCredentials!,
    branchAEvent: state.branchAEvent!,
    branchAOldEvent: state.branchAOldEvent!,
    branchBEvent: state.branchBEvent!,
  };
}
