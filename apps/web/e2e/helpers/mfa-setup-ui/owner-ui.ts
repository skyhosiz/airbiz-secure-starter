// RTE: Browser UI helpers for the owner MFA setup E2E flow.
// Boundary: test UI interactions only; never logs MFA secret, code, or otpauth URL.
import { expect, type Page } from '@playwright/test';
import { generate } from '../../../../api/node_modules/otplib';

export type MfaSetupSecrets = {
  secret: string;
  otpauthUrl: string;
  totpCode: string;
};

export async function startMfaSetupAndReadSecrets(page: Page): Promise<MfaSetupSecrets> {
  await expect(page.getByRole('heading', { name: 'Account security' })).toBeVisible();
  const startSetupButton = page.getByRole('button', { name: 'Start MFA setup' });
  await expect(startSetupButton).toBeVisible();
  const setupResponsePromise = page
    .waitForResponse(
      (response) =>
        response.request().method() === 'POST' && new URL(response.url()).pathname === '/auth/mfa/totp/setup',
      { timeout: 5000 },
    )
    .catch(() => null);
  await startSetupButton.click();
  const setupResponse = await setupResponsePromise;
  expect(setupResponse, 'POST /auth/mfa/totp/setup should be observed after clicking Start MFA setup').not.toBeNull();
  expect(setupResponse?.status(), 'POST /auth/mfa/totp/setup should return 200').toBe(200);

  await expect(page.locator('#mfa-setup-secret')).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Scan or save this setup key now. For security, it will not be shown again.')).toBeVisible();
  await expect(page.getByText('If you leave or refresh this page before verifying, you will need to restart setup.')).toBeVisible();
  await expect(page.getByText('Do not share this key.')).toBeVisible();

  const secret = await page.locator('#mfa-setup-secret').inputValue();
  const otpauthUrl = await page.locator('#mfa-setup-url').inputValue();
  const totpCode = await generate({ secret, strategy: 'totp' });

  return { secret, otpauthUrl, totpCode };
}

export async function expectBrowserStorageOmitsMfaSetupSecrets(page: Page, values: MfaSetupSecrets) {
  const storageContainsSensitiveValue = await page.evaluate(
    ({ expectedSecret, expectedCode, expectedUrl }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some(
        (value) => value.includes(expectedSecret) || value.includes(expectedCode) || value.includes(expectedUrl),
      );
    },
    {
      expectedSecret: values.secret,
      expectedCode: values.totpCode,
      expectedUrl: values.otpauthUrl,
    },
  );
  expect(storageContainsSensitiveValue, 'browser storage must not keep the setup secret, code, or otpauth URL').toBeFalsy();
}
