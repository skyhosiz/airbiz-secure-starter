// RTE: Auth assertions for the owner MFA setup E2E flow.
// Boundary: verifies session/cookie behavior only; does not expose MFA secrets.
import { expect, type APIRequestContext, type Page } from '@playwright/test';
import { generate } from '../../../../api/node_modules/otplib';
import {
  expectNoNormalAuthCookie,
  expectNormalAuthCookie,
  getSetCookieHeaders,
  isAuthIdentity,
  isMfaRequiredPayload,
} from './assertions';
import type { FixtureCredentials } from './types';

export async function expectSameSessionMfaEnabled(page: Page, apiURL: string) {
  const browserCookies = await page.context().cookies();
  const cookieHeader = browserCookies.map((cookie) => `${cookie.name}=${cookie.value}`).join('; ');
  expect(cookieHeader, 'browser context should keep an auth cookie after enabling MFA').toBeTruthy();
  const meResponse = await page.request.get(`${apiURL}/auth/me`, {
    headers: { Cookie: cookieHeader },
  });
  expect(meResponse.status()).toBe(200);
  const payload: unknown = await meResponse.json();
  expect(isAuthIdentity(payload), 'same-session /auth/me should return an authenticated identity').toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.mfaEnabled).toBe(true);
  }
}

export async function expectPasswordOnlyLoginRequiresMfa(
  request: APIRequestContext,
  apiURL: string,
  owner: FixtureCredentials,
) {
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
    },
  });
  expect(response.status()).toBe(200);
  expectNoNormalAuthCookie(getSetCookieHeaders(response), 'password-only login after setup');
  const payload: unknown = await response.json();
  expect(isMfaRequiredPayload(payload), 'password-only login after setup should return mfaRequired').toBeTruthy();
}

export async function expectValidTotpLoginIssuesNormalSession(
  request: APIRequestContext,
  apiURL: string,
  owner: FixtureCredentials,
  secret: string,
) {
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: owner.email,
      password: owner.password,
      totpCode: await generate({ secret, strategy: 'totp' }),
    },
  });
  expect(response.status()).toBe(200);
  expectNormalAuthCookie(getSetCookieHeaders(response), 'valid TOTP login after setup');
  const payload: unknown = await response.json();
  expect(isAuthIdentity(payload), 'valid TOTP login after setup should return identity').toBeTruthy();

  if (isAuthIdentity(payload)) {
    expect(payload.mfaEnabled).toBe(true);
  }
}
