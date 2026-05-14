// RTE: Verifies OWNER/ADMIN TOTP MFA auth behavior with self-contained local/dev fixtures.
// Boundary: E2E auth/MFA behavior only; creates safety-gated fixture users and never prints TOTP secrets or codes.
import { test } from '@playwright/test';
import {
  acceptValidOwnerTotpLogin,
  authenticateDispatcherAndTechnicianWithoutMfa,
  cleanupMfaTotpAuthFixtures,
  enableOwnerMfaAndAssertEncryptedStorage,
  keepBrowserMfaLoginSecretsOutOfStorage,
  preferResetRequiredOverMfaChallenge,
  rejectInvalidOwnerTotpLogin,
  requireMfaForPasswordOnlyOwnerLogin,
  setupMfaTotpAuthFixtures,
} from '../helpers/mfa-totp-auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => setupMfaTotpAuthFixtures());
test.afterAll(async () => cleanupMfaTotpAuthFixtures());

test('OWNER MFA setup returns otpauth URL and valid TOTP enables MFA with encrypted storage', async ({ request }) => {
  await enableOwnerMfaAndAssertEncryptedStorage(request);
});

test('OWNER MFA password-only login returns mfaRequired and no normal cookie', async ({ request }) => {
  await requireMfaForPasswordOnlyOwnerLogin(request);
});

test('OWNER MFA invalid TOTP fails and does not issue a normal cookie', async ({ request }) => {
  await rejectInvalidOwnerTotpLogin(request);
});

test('OWNER MFA valid TOTP issues a normal session', async ({ request }) => {
  await acceptValidOwnerTotpLogin(request);
});

test('browser MFA login keeps password and TOTP code out of browser storage', async ({ page }) => {
  await keepBrowserMfaLoginSecretsOutOfStorage(page);
});

test('DISPATCHER and TECHNICIAN login remains unchanged', async ({ request }) => {
  await authenticateDispatcherAndTechnicianWithoutMfa(request);
});

test('reset-required OWNER with MFA enabled returns resetRequired before mfaRequired', async ({ request }) => {
  await preferResetRequiredOverMfaChallenge(request);
});
