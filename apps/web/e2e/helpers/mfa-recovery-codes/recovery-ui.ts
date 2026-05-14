// RTE: Browser UI helpers for MFA recovery code E2E.
// Boundary: never logs or stores generated recovery codes outside test state.
import { expect, type Page } from '@playwright/test';
import { generate } from '../../../../api/node_modules/otplib';
import { RECOVERY_CODE_COUNT } from './constants';
import type { LoginCredentials } from './types';

export async function enableMfaAndGenerateCodes(page: Page, owner: LoginCredentials) {
  await page.goto('/settings/security');
  await page.getByRole('button', { name: 'Start MFA setup' }).click();
  await expect(page.locator('#mfa-setup-secret')).toBeVisible({ timeout: 15_000 });

  const secret = await page.locator('#mfa-setup-secret').inputValue();
  const totpCode = await generate({ secret, strategy: 'totp' });

  await page.locator('#mfa-setup-code').fill(totpCode);
  await page.getByRole('button', { name: 'Enable MFA' }).click();
  await expect(page.getByRole('heading', { name: 'MFA is enabled' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('heading', { name: 'Recovery codes' })).toBeVisible();
  await page.getByRole('button', { name: 'Generate recovery codes' }).click();
  await expect(page.getByText('Save these recovery codes now. They will not be shown again.')).toBeVisible();

  const codeTexts = await page.locator('.recovery-code-list code').allTextContents();
  expect(codeTexts, `${owner.email} should receive the expected recovery code count`).toHaveLength(RECOVERY_CODE_COUNT);

  return codeTexts;
}

export async function expectBrowserStorageOmitsRecoveryCodes(page: Page, recoveryCodes: string[]) {
  const storageContainsRecoveryCode = await page.evaluate((codes) => {
    const storageValues = [
      ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
        .filter((key): key is string => Boolean(key))
        .map((key) => window.localStorage.getItem(key) ?? ''),
      ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
        .filter((key): key is string => Boolean(key))
        .map((key) => window.sessionStorage.getItem(key) ?? ''),
    ];

    return storageValues.some((value) => codes.some((code) => value.includes(code)));
  }, recoveryCodes);
  expect(storageContainsRecoveryCode, 'browser storage must not keep recovery codes').toBeFalsy();
}
