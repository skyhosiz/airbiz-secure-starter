// RTE: Assertions for MFA recovery code E2E.
// Boundary: test assertions only; does not weaken auth/session semantics.
import { expect } from '@playwright/test';
import { AUTH_COOKIE_NAME } from './constants';
import type { AuthIdentity, MfaRequiredPayload, RecoveryStatusPayload, ResetRequiredPayload } from './types';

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
  return payload.mfaRequired === true && typeof payload.email === 'string' && (payload.role === 'OWNER' || payload.role === 'ADMIN');
}

export function isResetRequiredPayload(value: unknown): value is ResetRequiredPayload {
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

export function isRecoveryStatusPayload(value: unknown): value is RecoveryStatusPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<RecoveryStatusPayload>;
  return typeof payload.unusedCount === 'number' && Number.isInteger(payload.unusedCount) && payload.unusedCount >= 0;
}

function isAuthCookieClearHeader(header: string) {
  const lowerHeader = header.toLowerCase();
  return lowerHeader.startsWith(`${AUTH_COOKIE_NAME}=`) && (lowerHeader.includes('max-age=0') || lowerHeader.includes('expires=thu, 01 jan 1970'));
}

function isNormalAuthCookieSetHeader(header: string) {
  return header.startsWith(`${AUTH_COOKIE_NAME}=`) && !isAuthCookieClearHeader(header);
}

export function getSetCookieHeaders(response: { headersArray(): Array<{ name: string; value: string }> }) {
  return response.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value);
}

export function expectNoNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)), `${context} should not issue a normal ${AUTH_COOKIE_NAME}`).toBeFalsy();
}

export function expectNormalAuthCookie(setCookieHeaders: string[], context: string) {
  expect(setCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header)), `${context} should issue a normal ${AUTH_COOKIE_NAME}`).toBeTruthy();
}
