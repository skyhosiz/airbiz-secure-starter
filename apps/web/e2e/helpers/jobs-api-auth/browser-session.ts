// RTE: Adds jobs API auth sessions to browser contexts across web/API hosts.
// Boundary: jobs E2E browser setup only; does not bypass API auth or product route guards.
import type { APIRequestContext, BrowserContext } from '@playwright/test';
import { createAuthSession, getApiURL } from '../auth';
import type { LoginCredentials } from '../self-contained-fixtures';

type BrowserCookie = {
  name: string;
  value: string;
  url: string;
  httpOnly: boolean;
  secure: boolean;
  sameSite: 'Lax' | 'Strict' | 'None';
};

function getWebURL() {
  return process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000';
}

function getBrowserApiURL() {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

function parseSetCookieHeader(header: string, targetUrl: string): BrowserCookie {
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

  return {
    name: cookiePair.slice(0, separatorIndex),
    value: decodeURIComponent(cookiePair.slice(separatorIndex + 1)),
    url: targetUrl,
    httpOnly: attributeMap.has('httponly'),
    secure: attributeMap.has('secure'),
    sameSite: sameSite === 'strict' ? 'Strict' : sameSite === 'none' ? 'None' : 'Lax',
  };
}

function localHostVariants(url: string) {
  const parsedUrl = new URL(url);
  const hosts =
    parsedUrl.hostname === 'localhost'
      ? ['localhost', '127.0.0.1']
      : parsedUrl.hostname === '127.0.0.1'
        ? ['127.0.0.1', 'localhost']
        : [parsedUrl.hostname];

  return hosts.map((host) => {
    const variant = new URL(parsedUrl);
    variant.hostname = host;
    return variant.toString();
  });
}

function getBrowserCookieTargets() {
  const urlsByOrigin = new Map<string, string>();
  const localFallbacks = ['http://localhost:3000', 'http://127.0.0.1:3000', 'http://localhost:4000', 'http://127.0.0.1:4000'];

  [getWebURL(), getApiURL(), getBrowserApiURL(), ...localFallbacks].flatMap(localHostVariants).forEach((url) => {
    urlsByOrigin.set(new URL(url).origin, url);
  });

  return [...urlsByOrigin.values()];
}

export async function authenticateJobsBrowserContext(
  request: APIRequestContext,
  context: BrowserContext,
  credentials: LoginCredentials,
) {
  const session = await createAuthSession(request, credentials);
  const cookies = getBrowserCookieTargets().flatMap((url) =>
    session.setCookieHeaders.map((header) => parseSetCookieHeader(header, url)),
  );

  await context.addCookies(cookies);
  return session.identity;
}
