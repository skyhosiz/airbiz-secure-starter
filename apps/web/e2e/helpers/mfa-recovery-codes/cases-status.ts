// RTE: Recovery-code status and regeneration case.
// Boundary: preserves unusedCount-only and old-code invalidation checks.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from '../auth';
import { expectNoNormalAuthCookie, getSetCookieHeaders, isRecoveryStatusPayload } from './assertions';
import { RECOVERY_CODE_COUNT } from './constants';
import { enableMfaAndGenerateCodes } from './recovery-ui';
import { getMfaRecoveryCodeFixtureOrSkip, mfaRecoveryCodeState } from './state';

export async function statusEndpointReturnsUnusedCountAndRegenerateInvalidatesOldCodes(
  page: Page,
  context: BrowserContext,
  request: APIRequestContext,
) {
  const admin = getMfaRecoveryCodeFixtureOrSkip(mfaRecoveryCodeState.admin, 'admin');
  const apiURL = getApiURL();

  await authenticateBrowserContext(request, context, admin);
  const firstCodes = await enableMfaAndGenerateCodes(page, admin);

  const statusResponse = await request.get(`${apiURL}/auth/mfa/recovery-codes/status`);
  expect(statusResponse.status()).toBe(200);
  const statusPayload: unknown = await statusResponse.json();
  expect(isRecoveryStatusPayload(statusPayload), 'status endpoint should return unusedCount only').toBeTruthy();
  expect(Object.keys(statusPayload as Record<string, unknown>).sort()).toEqual(['unusedCount']);

  await page.getByRole('button', { name: 'Generate recovery codes' }).click();
  await expect(page.locator('.recovery-code-list code')).toHaveCount(RECOVERY_CODE_COUNT);
  mfaRecoveryCodeState.adminRecoveryCodes = await page.locator('.recovery-code-list code').allTextContents();

  const oldCodeLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: admin.email, password: admin.password, recoveryCode: firstCodes[0] },
  });
  expect(oldCodeLoginResponse.status()).toBe(401);
  expectNoNormalAuthCookie(getSetCookieHeaders(oldCodeLoginResponse), 'old recovery code after regenerate');
}
