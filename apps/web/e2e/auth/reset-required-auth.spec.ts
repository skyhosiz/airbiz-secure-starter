// RTE: Verifies the reset-required owner/admin auth contract added for bootstrap password recovery.
// Boundary: E2E auth/reset behavior only; creates safety-gated local/dev fixtures and must not touch shared users.
import { test } from '@playwright/test';
import {
  authenticateNormalDispatcherAndTechnician,
  cleanupResetRequiredAuthFixtures,
  clearStaleCookieAndShowResetForm,
  completeResetAndRequireRelogin,
  logoutInvalidatesCopiedSessionCookie,
  rejectResetRequiredLoginChallenge,
  rejectStaleSessionFromProtectedRoutes,
  setupResetRequiredAuthFixtures,
} from '../helpers/reset-required-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ request }) => setupResetRequiredAuthFixtures(request));
test.afterAll(async () => cleanupResetRequiredAuthFixtures());

test('reset-required login challenge does not issue a normal session cookie', async ({ request }) => {
  await rejectResetRequiredLoginChallenge(request);
});

test('reset-required browser login clears a stale normal cookie and shows reset form', async ({ context, page }) => {
  await clearStaleCookieAndShowResetForm(context, page);
});

test('reset-required stale session is rejected by auth/me and jobs access', async ({ context, page, request }) => {
  await rejectStaleSessionFromProtectedRoutes(context, page, request);
});

test('normal dispatcher and technician login flows still authenticate', async ({ request }) => {
  await authenticateNormalDispatcherAndTechnician(request);
});

test('logout invalidates a copied session cookie server-side', async ({ request }) => {
  await logoutInvalidatesCopiedSessionCookie(request);
});

test('reset completion invalidates the temp password and allows the new password after re-login', async ({ request }) => {
  await completeResetAndRequireRelogin(request);
});
