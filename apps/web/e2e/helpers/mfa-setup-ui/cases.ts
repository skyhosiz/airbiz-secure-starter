// RTE: Behavior-flow cases for MFA setup UI E2E.
// Boundary: preserves original test behavior; no production MFA behavior changes.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../auth';
import {
  expectPasswordOnlyLoginRequiresMfa,
  expectSameSessionMfaEnabled,
  expectValidTotpLoginIssuesNormalSession,
} from './owner-auth';
import { expectBrowserStorageOmitsMfaSetupSecrets, startMfaSetupAndReadSecrets } from './owner-ui';
import { expectMfaSetupAccessDenied, expectPrivilegedMfaSetupAccess } from './role-access';
import { getMfaSetupUiFixtureOrSkip, mfaSetupUiState } from './state';

export async function ownerCanCompleteMfaSetupUiAndFutureLoginsRequireTotp(
  page: Page,
  context: BrowserContext,
  request: APIRequestContext,
) {
  const owner = getMfaSetupUiFixtureOrSkip(mfaSetupUiState.owner, 'owner');
  const apiURL = getApiURL();

  await authenticateBrowserContext(request, context, owner);
  await page.goto('/settings/security');
  const setupSecrets = await startMfaSetupAndReadSecrets(page);

  await page.locator('#mfa-setup-code').fill(setupSecrets.totpCode);
  await page.getByRole('button', { name: 'Enable MFA' }).click();

  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();
  await page.reload();
  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();

  await expectSameSessionMfaEnabled(page, apiURL);
  await expectBrowserStorageOmitsMfaSetupSecrets(page, setupSecrets);
  await expectPasswordOnlyLoginRequiresMfa(request, apiURL, owner);
  await expectValidTotpLoginIssuesNormalSession(request, apiURL, owner, setupSecrets.secret);
}

export async function adminCanAccessMfaSetupPage(page: Page, context: BrowserContext, request: APIRequestContext) {
  const admin = getMfaSetupUiFixtureOrSkip(mfaSetupUiState.admin, 'admin');

  await authenticateBrowserContext(request, context, admin);
  await page.goto('/settings/security');
  await expectPrivilegedMfaSetupAccess(page);
}

export async function dispatcherAccessDeniedOnMfaSetupPage(page: Page, context: BrowserContext, request: APIRequestContext) {
  const dispatcher = getMfaSetupUiFixtureOrSkip(mfaSetupUiState.dispatcher, 'dispatcher');

  await authenticateBrowserContext(request, context, dispatcher);
  await page.goto('/settings/security');
  await expectMfaSetupAccessDenied(page);
}

export async function technicianAccessDeniedOnMfaSetupPage(page: Page, context: BrowserContext, request: APIRequestContext) {
  const technician = getMfaSetupUiFixtureOrSkip(mfaSetupUiState.technician, 'technician');

  await authenticateBrowserContext(request, context, technician);
  await page.goto('/settings/security');
  await expectMfaSetupAccessDenied(page);
}
