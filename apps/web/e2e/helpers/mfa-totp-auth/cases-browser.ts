// RTE: MFA TOTP browser storage privacy case body.
// Boundary: browser assertion only; generated TOTP code remains in memory.
import { expect, type Page } from '@playwright/test';
import { getEnabledOwnerFixtureOrSkip } from './state';
import { generateTotpCode } from './totp';

export async function keepBrowserMfaLoginSecretsOutOfStorage(page: Page) {
  const owner = getEnabledOwnerFixtureOrSkip();
  const totpCode = await generateTotpCode(owner.totpSecret);

  await page.goto('/login');
  await page.locator('#email').fill(owner.email);
  await page.locator('#password').fill(owner.password);
  await page.locator('button[type="submit"]').click();
  await expect(page.locator('#totp-code')).toBeVisible();
  await page.locator('#totp-code').fill(totpCode);
  await page.locator('button[type="submit"]').click();
  await expect(page).toHaveURL(/\/dashboard/);

  const storageContainsSecret = await page.evaluate(
    ({ password, totpCode }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some((value) => value.includes(password) || value.includes(totpCode));
    },
    { password: owner.password, totpCode },
  );
  expect(storageContainsSecret, 'password and TOTP code should not be stored in browser storage').toBeFalsy();
}
