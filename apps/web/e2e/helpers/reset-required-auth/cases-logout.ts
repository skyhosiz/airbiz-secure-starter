// RTE: Session revocation logout case body.
// Boundary: auth/session assertions only; never logs cookie values.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { expectAuthCookieCleared, isNormalAuthCookieSetHeader, parseAuthSetCookie } from './cookies';
import { getDispatcherCredentialsOrSkip } from './state';

export async function logoutInvalidatesCopiedSessionCookie(request: APIRequestContext) {
  const credentials = getDispatcherCredentialsOrSkip();
  const apiURL = getApiURL();
  const loginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: credentials.email, password: credentials.password },
  });

  expect(loginResponse.status()).toBe(200);
  const copiedCookie = parseAuthSetCookie(
    loginResponse.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value),
  ).staleCookieHeader;

  const logoutResponse = await request.post(`${apiURL}/auth/logout`, {
    headers: { Cookie: copiedCookie },
  });
  expect(logoutResponse.status()).toBe(200);
  expectAuthCookieCleared(
    logoutResponse.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value),
    'logout',
  );

  const staleSessionResponse = await request.get(`${apiURL}/auth/me`, {
    headers: { Cookie: copiedCookie },
  });
  expect(staleSessionResponse.status()).toBe(401);

  const reloginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: credentials.email, password: credentials.password },
  });
  expect(reloginResponse.status()).toBe(200);
  expect(
    reloginResponse
      .headersArray()
      .some((header) => header.name.toLowerCase() === 'set-cookie' && isNormalAuthCookieSetHeader(header.value)),
    're-login after logout should issue a new normal auth session cookie',
  ).toBeTruthy();
}
