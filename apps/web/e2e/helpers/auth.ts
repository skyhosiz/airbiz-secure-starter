// RTE: Authenticates Playwright browser contexts through the existing API login endpoint.
// Boundary: E2E setup only; does not bypass API auth, expose session data, or alter production route behavior.
import { expect, type APIRequestContext, type BrowserContext } from '@playwright/test';

type LoginCookie = {
  name: string;
  value: string;
  domain: string;
  path: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'Lax' | 'Strict' | 'None';
};

export function getApiURL() {
  return process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000';
}

function getWebURL() {
  return process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
}

type AuthCredentials = {
  email: string;
  password: string;
  totpCode?: string;
  recoveryCode?: string;
};

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
};

export type AuthSession = {
  identity: AuthIdentity;
  setCookieHeaders: string[];
};

function requireAuthEnv(primaryName: string, fallbackName: string) {
  const value = process.env[primaryName]?.trim() || process.env[fallbackName]?.trim();

  if (!value) {
    throw new Error(`${primaryName} or ${fallbackName} is required for E2E auth`);
  }

  return value;
}

function getAuthCredentials(): AuthCredentials {
  return {
    email: requireAuthEnv('PLAYWRIGHT_AUTH_EMAIL', 'AUTH_SEED_DISPATCHER_EMAIL'),
    password: requireAuthEnv('PLAYWRIGHT_AUTH_PASSWORD', 'AUTH_SEED_DISPATCHER_TEMP_PASSWORD'),
  };
}

export function getTechnicianAuthCredentials(): AuthCredentials {
  return {
    email: requireAuthEnv('PLAYWRIGHT_TECHNICIAN_AUTH_EMAIL', 'AUTH_SEED_TECHNICIAN_EMAIL'),
    password: requireAuthEnv('PLAYWRIGHT_TECHNICIAN_AUTH_PASSWORD', 'AUTH_SEED_TECHNICIAN_TEMP_PASSWORD'),
  };
}

async function loginApiRequest(request: APIRequestContext, credentials: AuthCredentials): Promise<AuthSession> {
  const apiURL = getApiURL();
  const loginBody: { email: string; password: string; totpCode?: string; recoveryCode?: string } = {
    email: credentials.email,
    password: credentials.password,
  };

  if (typeof credentials.totpCode === 'string') {
    const trimmedTotpCode = credentials.totpCode.trim();

    if (trimmedTotpCode) {
      loginBody.totpCode = trimmedTotpCode;
    }
  }

  if (typeof credentials.recoveryCode === 'string') {
    const trimmedRecoveryCode = credentials.recoveryCode.trim();

    if (trimmedRecoveryCode) {
      loginBody.recoveryCode = trimmedRecoveryCode;
    }
  }

  const loginResponse = await request.post(`${apiURL}/auth/login`, {
    data: loginBody,
  });

  if (!loginResponse.ok()) {
    const responseText = await loginResponse.text();
    expect(
      loginResponse.ok(),
      `POST ${apiURL}/auth/login should authenticate E2E user; received ${loginResponse.status()} ${responseText}`,
    ).toBeTruthy();
  }

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.ok(), `GET ${apiURL}/auth/me should confirm E2E session`).toBeTruthy();
  const identity = (await meResponse.json()) as AuthIdentity;

  const setCookieHeaders = loginResponse
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);

  expect(setCookieHeaders.length, 'POST /auth/login should return an auth session cookie').toBeGreaterThan(0);

  return { identity, setCookieHeaders };
}

export async function authenticateApiRequest(request: APIRequestContext, credentials = getAuthCredentials()) {
  const { identity } = await loginApiRequest(request, credentials);
  return identity;
}

export async function createAuthSession(request: APIRequestContext, credentials = getAuthCredentials()) {
  return loginApiRequest(request, credentials);
}

function parseSetCookieHeader(header: string, webURL: string): LoginCookie {
  const [cookiePair, ...attributes] = header.split(';').map((part) => part.trim());
  const separatorIndex = cookiePair.indexOf('=');

  if (separatorIndex <= 0) {
    throw new Error('login response returned an invalid Set-Cookie header');
  }

  const attributeMap = new Map(
    attributes.map((attribute) => {
      const [name, ...valueParts] = attribute.split('=');
      return [name.toLowerCase(), valueParts.join('=')];
    }),
  );

  const sameSite = attributeMap.get('samesite')?.toLowerCase();
  const parsedWebURL = new URL(webURL);

  return {
    name: cookiePair.slice(0, separatorIndex),
    value: decodeURIComponent(cookiePair.slice(separatorIndex + 1)),
    domain: parsedWebURL.hostname,
    path: attributeMap.get('path') || '/',
    httpOnly: attributeMap.has('httponly'),
    secure: attributeMap.has('secure'),
    sameSite: sameSite === 'strict' ? 'Strict' : sameSite === 'none' ? 'None' : 'Lax',
  };
}

export async function authenticateBrowserContext(
  request: APIRequestContext,
  context: BrowserContext,
  credentials = getAuthCredentials(),
) {
  const { identity, setCookieHeaders } = await createAuthSession(request, credentials);

  await addAuthSessionToBrowserContext(context, { identity, setCookieHeaders });
  return identity;
}

export async function addAuthSessionToBrowserContext(context: BrowserContext, session: AuthSession) {
  await context.addCookies(session.setCookieHeaders.map((header) => parseSetCookieHeader(header, getWebURL())));
  return session.identity;
}
