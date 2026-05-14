// RTE: Cookie helpers for reset-required auth E2E assertions.
// Boundary: parses/asserts test response headers only; never prints cookie values.
import { expect } from '@playwright/test';
import { AUTH_COOKIE_NAME } from './constants';

export function parseAuthSetCookie(setCookieHeaders: string[]) {
  const authCookie = setCookieHeaders.find((header) => header.startsWith(`${AUTH_COOKIE_NAME}=`));

  if (!authCookie) {
    throw new Error('login did not return auth cookie');
  }

  const cookiePair = authCookie.split(';')[0];
  const separatorIndex = cookiePair.indexOf('=');

  if (separatorIndex <= 0) {
    throw new Error('login returned malformed auth cookie');
  }

  const encodedValue = cookiePair.slice(separatorIndex + 1);

  return {
    staleCookieHeader: cookiePair,
    staleCookieBrowserValue: decodeURIComponent(encodedValue),
  };
}

export function isAuthCookieClearHeader(header: string) {
  const lowerHeader = header.toLowerCase();

  return (
    lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) &&
    (lowerHeader.includes('max-age=0') || lowerHeader.includes('expires=thu, 01 jan 1970'))
  );
}

export function isNormalAuthCookieSetHeader(header: string) {
  return header.startsWith(`${AUTH_COOKIE_NAME}=`) && !isAuthCookieClearHeader(header);
}

export function expectAuthCookieCleared(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isAuthCookieClearHeader(header)),
    `${context} should clear ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

export function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should not issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeFalsy();
}
