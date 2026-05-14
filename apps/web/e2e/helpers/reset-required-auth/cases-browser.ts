// RTE: Reset-required browser stale-cookie cases.
// Boundary: browser/session assertions only; no fixture mutation.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { getApiURL } from '../auth';
import { AUTH_COOKIE_NAME } from './constants';
import { expectAuthCookieCleared } from './cookies';
import { webCookieBaseURL } from './safety';
import { getResetFixtureOrSkip } from './state';

function staleCookie(fixture: ReturnType<typeof getResetFixtureOrSkip>) {
  const baseURL = webCookieBaseURL();
  return {
    name: AUTH_COOKIE_NAME,
    value: fixture.staleCookieBrowserValue,
    domain: baseURL.hostname,
    path: '/',
    httpOnly: true,
    secure: baseURL.protocol === 'https:',
    sameSite: 'Lax' as const,
  };
}

export async function clearStaleCookieAndShowResetForm(context: BrowserContext, page: Page) {
  const fixture = getResetFixtureOrSkip();
  await context.addCookies([staleCookie(fixture)]);

  await page.goto('/login');
  await page.locator('#email').fill(fixture.email);
  await page.locator('#password').fill(fixture.temporaryPassword);
  await page.locator('button[type="submit"]').click();

  await expect(page.locator('#reset-current-password')).toBeVisible();
  await expect(page.getByText('Password reset is required before this account can continue.')).toBeVisible();

  const storageContainsPassword = await page.evaluate(
    ({ temporaryPassword, newPassword }) => {
      const storageValues = [
        ...Array.from({ length: window.localStorage.length }, (_, index) => window.localStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.localStorage.getItem(key) ?? ''),
        ...Array.from({ length: window.sessionStorage.length }, (_, index) => window.sessionStorage.key(index))
          .filter((key): key is string => Boolean(key))
          .map((key) => window.sessionStorage.getItem(key) ?? ''),
      ];

      return storageValues.some((value) => value.includes(temporaryPassword) || value.includes(newPassword));
    },
    { temporaryPassword: fixture.temporaryPassword, newPassword: fixture.newPassword },
  );
  expect(storageContainsPassword, 'passwords should not be stored in browser storage').toBeFalsy();

  const authCookies = (await context.cookies()).filter((cookie) => cookie.name === AUTH_COOKIE_NAME);
  expect(authCookies, 'reset-required browser login should remove normal auth cookies').toHaveLength(0);
}

export async function rejectStaleSessionFromProtectedRoutes(context: BrowserContext, page: Page, request: APIRequestContext) {
  const fixture = getResetFixtureOrSkip();
  const apiURL = getApiURL();
  const meResponse = await request.get(`${apiURL}/auth/me`, { headers: { Cookie: fixture.staleCookieHeader } });

  expect(meResponse.status()).toBe(401);
  expectAuthCookieCleared(
    meResponse.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value),
    'GET /auth/me stale reset-required session',
  );

  const jobsResponse = await request.get(`${apiURL}/jobs`, { headers: { Cookie: fixture.staleCookieHeader } });
  expect(jobsResponse.status()).toBe(401);

  await context.addCookies([staleCookie(fixture)]);
  await page.goto('/jobs');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fjobs$|\/login\?redirectTo=\/jobs$/);
}
