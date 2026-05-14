// RTE: Assertions for MFA setup UI E2E.
// Boundary: test assertions only; does not weaken auth/session semantics.
import { expect } from '@playwright/test';
import type { AuthIdentity, MfaRequiredPayload } from './types';

const AUTH_COOKIE_NAME = 'airbiz_session';

export function isAuthIdentity(value: unknown): value is AuthIdentity {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const identity = value as Partial<AuthIdentity>;
  return (
    typeof identity.id === 'string' &&
    typeof identity.email === 'string' &&
    typeof identity.fullName === 'string' &&
    typeof identity.role === 'string' &&
    typeof identity.branchId === 'string' &&
    typeof identity.mfaEnabled === 'boolean'
  );
}

export function isMfaRequiredPayload(value: unknown): value is MfaRequiredPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<MfaRequiredPayload>;
  return (
    payload.mfaRequired === true &&
    typeof payload.email === 'string' &&
    (payload.role === 'OWNER' || payload.role === 'ADMIN')
  );
}

export function getSetCookieHeaders(response: { headersArray(): Array<{ name: string; value: string }> }) {
  return response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === 'set-cookie')
    .map((header) => header.value);
}

function isNormalAuthCookieSetHeader(header: string) {
  const lowerHeader = header.toLowerCase();

  const isClearHeader =
    lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) &&
    (lowerHeader.includes('max-age=0') || lowerHeader.includes('expires=thu, 01 jan 1970'));

  return lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) && !isClearHeader;
}

export function expectNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeTruthy();
}

export function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(
    setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)),
    `${context} should not issue a normal ${AUTH_COOKIE_NAME}`,
  ).toBeFalsy();
}
