// RTE: Verifies the protected MFA setup UI flow with self-contained local/dev auth fixtures.
// Boundary: security settings UI and auth behavior only; it must not rely on seed credentials or print secrets.
import { test } from '@playwright/test';
import {
  adminCanAccessMfaSetupPage,
  cleanupMfaSetupUiFixtures,
  dispatcherAccessDeniedOnMfaSetupPage,
  ownerCanCompleteMfaSetupUiAndFutureLoginsRequireTotp,
  setupMfaSetupUiFixtures,
  technicianAccessDeniedOnMfaSetupPage,
} from '../helpers/mfa-setup-ui';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupMfaSetupUiFixtures);
test.afterAll(cleanupMfaSetupUiFixtures);

test('OWNER can complete MFA setup UI and future logins require TOTP', async ({ page, context, request }) => {
  test.setTimeout(60_000);
  await ownerCanCompleteMfaSetupUiAndFutureLoginsRequireTotp(page, context, request);
});

test('ADMIN can access the MFA setup page', async ({ page, context, request }) => {
  await adminCanAccessMfaSetupPage(page, context, request);
});

test('DISPATCHER access is denied on the MFA setup page', async ({ page, context, request }) => {
  await dispatcherAccessDeniedOnMfaSetupPage(page, context, request);
});

test('TECHNICIAN access is denied on the MFA setup page', async ({ page, context, request }) => {
  await technicianAccessDeniedOnMfaSetupPage(page, context, request);
});
