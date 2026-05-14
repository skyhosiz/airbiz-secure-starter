// RTE: Verifies MFA recovery code generation, hashed storage, one-time use, and login fallback.
// Boundary: recovery-code auth behavior only; uses safety-gated local/dev fixtures and never logs codes or secrets.
import { test } from '@playwright/test';
import {
  cleanupMfaRecoveryCodeFixtures,
  dispatcherAndTechnicianLoginRemainsUnchanged,
  ownerCanGenerateRecoveryCodesDisplayedOnceAndStoredHashedOnly,
  recoveryCodeLoginSucceedsOnceAndInvalidFails,
  resetRequiredStillTakesPriorityOverMfaRecoveryCodes,
  setupMfaRecoveryCodeFixtures,
  statusEndpointReturnsUnusedCountAndRegenerateInvalidatesOldCodes,
} from '../helpers/mfa-recovery-codes';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupMfaRecoveryCodeFixtures);
test.afterAll(cleanupMfaRecoveryCodeFixtures);

test('OWNER with MFA enabled can generate recovery codes that are displayed once and stored hashed only', async ({ page, context, request }) => {
  test.setTimeout(90_000);
  await ownerCanGenerateRecoveryCodesDisplayedOnceAndStoredHashedOnly(page, context, request);
});

test('status endpoint returns unusedCount only and regenerate invalidates old codes', async ({ page, context, request }) => {
  test.setTimeout(90_000);
  await statusEndpointReturnsUnusedCountAndRegenerateInvalidatesOldCodes(page, context, request);
});

test('valid recovery code login succeeds once and invalid recovery code fails without a normal cookie', async ({ request }) => {
  await recoveryCodeLoginSucceedsOnceAndInvalidFails(request);
});

test('reset-required still takes priority over MFA recovery codes', async ({ request }) => {
  await resetRequiredStillTakesPriorityOverMfaRecoveryCodes(request);
});

test('DISPATCHER and TECHNICIAN login remains unchanged', async ({ request }) => {
  await dispatcherAndTechnicianLoginRemainsUnchanged(request);
});
