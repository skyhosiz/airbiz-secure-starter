// RTE: Owner recovery-code generation case for MFA recovery E2E.
// Boundary: preserves display-once and hashed-only behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { expectRecoveryCodesStoredHashedOnly } from './db-assertions';
import { enableMfaAndGenerateCodes, expectBrowserStorageOmitsRecoveryCodes } from './recovery-ui';
import { getMfaRecoveryCodeFixtureOrSkip, mfaRecoveryCodeState } from './state';

export async function ownerCanGenerateRecoveryCodesDisplayedOnceAndStoredHashedOnly(
  page: Page,
  context: BrowserContext,
  request: APIRequestContext,
) {
  const owner = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.owner, 'owner');

  await authenticateBrowserContext(request, context, owner);
  const recoveryCodes = await enableMfaAndGenerateCodes(page, owner);
  mfaRecoveryCodeState.ownerRecoveryCodes = recoveryCodes;

  await expect(page.getByText('Each code can be used once.')).toBeVisible();
  await expect(page.getByText('Do not share these codes.')).toBeVisible();
  await expectBrowserStorageOmitsRecoveryCodes(page, recoveryCodes);

  await page.getByRole('button', { name: 'I have saved these codes' }).click();
  await expect(page.locator('.recovery-code-list code')).toHaveCount(0);
  await expectRecoveryCodesStoredHashedOnly(owner.userId, recoveryCodes);
}
