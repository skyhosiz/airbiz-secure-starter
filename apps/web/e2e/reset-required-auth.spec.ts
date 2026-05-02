// RTE: Verifies the reset-required owner/admin auth contract added for bootstrap password recovery.
// Boundary: E2E auth/reset behavior only; requires explicit local/dev fixtures and must not create production data.
import { expect, test } from '@playwright/test';
import {
  authenticateApiRequest,
  getApiURL,
  getTechnicianAuthCredentials,
} from './helpers/auth';

const AUTH_COOKIE_NAME = 'airbiz_session';

type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

type ResetFixture = {
  email: string;
  temporaryPassword: string;
  newPassword: string;
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function readResetFixture(): ResetFixture | null {
  const email = readEnv('PLAYWRIGHT_RESET_REQUIRED_EMAIL');
  const temporaryPassword = readEnv('PLAYWRIGHT_RESET_REQUIRED_TEMP_PASSWORD');
  const newPassword = readEnv('PLAYWRIGHT_RESET_REQUIRED_NEW_PASSWORD');

  if (!email || !temporaryPassword || !newPassword) {
    return null;
  }

  return { email, temporaryPassword, newPassword };
}

function readStaleSessionCookieValue() {
  const cookieHeader = readEnv('PLAYWRIGHT_RESET_REQUIRED_STALE_SESSION_COOKIE_HEADER');

  if (cookieHeader) {
    const cookiePart = cookieHeader
      .split(';')
      .map((part) => part.trim())
      .find((part) => part.startsWith(`${AUTH_COOKIE_NAME}=`));

    if (cookiePart) {
      return cookiePart.slice(`${AUTH_COOKIE_NAME}=`.length);
    }
  }

  return readEnv('PLAYWRIGHT_RESET_REQUIRED_STALE_SESSION_COOKIE_VALUE');
}

function isResetRequiredPayload(value: unknown): value is ResetRequiredPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<ResetRequiredPayload>;
  return (
    payload.resetRequired === true &&
    typeof payload.email === 'string' &&
    (payload.role === 'OWNER' || payload.role === 'ADMIN') &&
    typeof payload.passwordResetExpiresAt === 'string'
  );
}

function expectAuthCookieCleared(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some(
      (header) =>
        header.toLowerCase().startsWith(`${AUTH_COOKIE_NAME}=`) &&
        (header.toLowerCase().includes('max-age=0') || header.toLowerCase().includes('expires=thu, 01 jan 1970')),
    ),
    `${context} should clear ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

function webCookieBaseURL() {
  return new URL(process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000');
}

test('reset-required login challenge does not issue a normal session cookie', async ({ request }) => {
  const fixture = readResetFixture();
  test.skip(!fixture, 'Requires PLAYWRIGHT_RESET_REQUIRED_EMAIL/TEMP_PASSWORD/NEW_PASSWORD');
  if (!fixture) {
    return;
  }

  const apiURL = getApiURL();
  const response = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.temporaryPassword,
    },
  });

  expect(response.status()).toBe(200);

  const payload: unknown = await response.json();
  expect(isResetRequiredPayload(payload), 'reset-required login should return the reset challenge payload').toBeTruthy();

  if (!isResetRequiredPayload(payload)) {
    return;
  }

  expect(payload.email).toBe(fixture.email.toLowerCase());
  expect(
    Number.isNaN(new Date(payload.passwordResetExpiresAt).getTime()),
    'reset expiry should be a valid timestamp',
  ).toBeFalsy();

  const setCookieHeaders = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);

  expectAuthCookieCleared(setCookieHeaders, 'reset-required login challenge');

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(401);
});

test('reset-required browser login clears a stale normal cookie and shows reset form', async ({ context, page }) => {
  const fixture = readResetFixture();
  test.skip(!fixture, 'Requires PLAYWRIGHT_RESET_REQUIRED_EMAIL/TEMP_PASSWORD/NEW_PASSWORD');
  if (!fixture) {
    return;
  }

  const baseURL = webCookieBaseURL();
  await context.addCookies([
    {
      name: AUTH_COOKIE_NAME,
      value: 'invalid-stale-session',
      domain: baseURL.hostname,
      path: '/',
      httpOnly: false,
      secure: baseURL.protocol === 'https:',
      sameSite: 'Lax',
    },
  ]);

  await page.goto('/login');
  await page.locator('#email').fill(fixture.email);
  await page.locator('#password').fill(fixture.temporaryPassword);
  await page.locator('button[type="submit"]').click();

  await expect(page.locator('#reset-current-password')).toBeVisible();
  await expect(page.getByText('Password reset is required before this account can continue.')).toBeVisible();

  const authCookies = (await context.cookies()).filter((cookie) => cookie.name === AUTH_COOKIE_NAME);
  expect(authCookies, 'reset-required browser login should remove normal auth cookies').toHaveLength(0);
});

test('reset-required stale session is rejected by auth/me and protected web route', async ({ context, page, request }) => {
  const staleCookieValue = readStaleSessionCookieValue();
  test.skip(
    !staleCookieValue,
    'Requires PLAYWRIGHT_RESET_REQUIRED_STALE_SESSION_COOKIE_HEADER or PLAYWRIGHT_RESET_REQUIRED_STALE_SESSION_COOKIE_VALUE',
  );
  if (!staleCookieValue) {
    return;
  }

  const apiURL = getApiURL();
  const meResponse = await request.get(`${apiURL}/auth/me`, {
    headers: {
      Cookie: `${AUTH_COOKIE_NAME}=${staleCookieValue}`,
    },
  });

  expect(meResponse.status()).toBe(401);
  expectAuthCookieCleared(
    meResponse
      .headersArray()
      .filter((header) => header.name.toLowerCase() === 'set-cookie')
      .map((header) => header.value),
    'GET /auth/me stale reset-required session',
  );

  const baseURL = webCookieBaseURL();
  await context.addCookies([
    {
      name: AUTH_COOKIE_NAME,
      value: staleCookieValue,
      domain: baseURL.hostname,
      path: '/',
      httpOnly: true,
      secure: baseURL.protocol === 'https:',
      sameSite: 'Lax',
    },
  ]);

  await page.goto('/dashboard');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fdashboard$|\/login\?redirectTo=\/dashboard$/);
});

test('normal dispatcher and technician login flows still authenticate', async ({ request }) => {
  const dispatcher = await authenticateApiRequest(request);
  expect(dispatcher.role).toBe('DISPATCHER');

  const technician = await authenticateApiRequest(request, getTechnicianAuthCredentials());
  expect(technician.role).toBe('TECHNICIAN');
});

test('reset completion invalidates the temp password and allows the new password after re-login', async ({ request }) => {
  const fixture = readResetFixture();
  test.skip(!fixture, 'Requires PLAYWRIGHT_RESET_REQUIRED_EMAIL/TEMP_PASSWORD/NEW_PASSWORD');
  test.skip(readEnv('PLAYWRIGHT_RESET_REQUIRED_ALLOW_MUTATION') !== 'YES', 'Requires PLAYWRIGHT_RESET_REQUIRED_ALLOW_MUTATION=YES');
  if (!fixture) {
    return;
  }

  const apiURL = getApiURL();
  const resetResponse = await request.post(`${apiURL}/auth/required-password-reset/complete`, {
    data: {
      email: fixture.email,
      currentPassword: fixture.temporaryPassword,
      newPassword: fixture.newPassword,
    },
  });

  expect(resetResponse.status()).toBe(200);
  const resetPayload = (await resetResponse.json()) as { message?: unknown };
  expect(resetPayload.message).toBe('Password reset complete. Please log in again.');

  const oldPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.temporaryPassword,
    },
  });
  expect(oldPasswordLoginResponse.status()).toBe(401);

  const newPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: {
      email: fixture.email,
      password: fixture.newPassword,
    },
  });
  expect(newPasswordLoginResponse.status()).toBe(200);

  const newPasswordLoginPayload: unknown = await newPasswordLoginResponse.json();
  expect(isResetRequiredPayload(newPasswordLoginPayload), 'new password login should not return resetRequired').toBeFalsy();

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
});
