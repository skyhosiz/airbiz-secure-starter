// RTE: Pure reset-required auth E2E assertions and payload guards.
// Boundary: test helper only; does not mutate DB, bypass auth, or print sensitive values.
import { expect } from '@playwright/test';

export const AUTH_COOKIE_NAME = 'airbiz_session';

const FORBIDDEN_AUDIT_KEY_PARTS = [
  'email',
  'currentpassword',
  'newpassword',
  'password',
  'passwordhash',
  'cookie',
  'session',
  'token',
  'header',
  'requestbody',
  'body',
] as const;

export type ResetRequiredPayload = {
  resetRequired: true;
  email: string;
  role: 'OWNER' | 'ADMIN';
  passwordResetExpiresAt: string;
};

export type AuthIdentity = {
  id: string;
  email: string;
  fullName: string;
  role: string;
  branchId: string;
};

export type AuditLogRow = {
  action: string;
  entityType: string;
  entityId: string;
  userId: string | null;
  metadataJson: unknown;
};

type ResetAuditFixture = {
  userId: string;
  email: string;
  temporaryPassword: string;
  newPassword: string;
};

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
    typeof identity.branchId === 'string'
  );
}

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

export function requireAuditRow<TAction extends string>(rows: AuditLogRow[], action: TAction) {
  const row = rows.find((candidate) => candidate.action === action);

  if (!row) {
    throw new Error(`missing reset audit action: ${action}`);
  }

  return row;
}

export function requireAuditMetadata(row: AuditLogRow) {
  expect(row.metadataJson, `${row.action} metadata should exist`).toBeTruthy();
  expect(Array.isArray(row.metadataJson), `${row.action} metadata should not be an array`).toBeFalsy();
  expect(typeof row.metadataJson, `${row.action} metadata should be an object`).toBe('object');

  return row.metadataJson as Record<string, unknown>;
}

function collectMetadataKeys(value: unknown): string[] {
  if (!value || typeof value !== 'object') {
    return [];
  }

  if (Array.isArray(value)) {
    return value.flatMap((entry) => collectMetadataKeys(entry));
  }

  return Object.entries(value as Record<string, unknown>).flatMap(([key, nestedValue]) => [
    key,
    ...collectMetadataKeys(nestedValue),
  ]);
}

export function expectWhitelistOnlyMetadata(metadata: Record<string, unknown>, expectedKeys: string[]) {
  expect(Object.keys(metadata).sort()).toEqual([...expectedKeys].sort());
}

export function expectSafeAuditMetadata(metadata: Record<string, unknown>, fixture: ResetAuditFixture) {
  const metadataText = JSON.stringify(metadata).toLowerCase();
  const metadataKeys = collectMetadataKeys(metadata).map((key) => key.toLowerCase().replace(/[^a-z0-9]/g, ''));

  expect(metadataText.includes(fixture.email.toLowerCase()), 'audit metadata must not contain full email').toBeFalsy();
  expect(
    metadataText.includes(fixture.temporaryPassword.toLowerCase()),
    'audit metadata must not contain current/temp password',
  ).toBeFalsy();
  expect(metadataText.includes(fixture.newPassword.toLowerCase()), 'audit metadata must not contain new password').toBeFalsy();

  for (const keyPart of FORBIDDEN_AUDIT_KEY_PARTS) {
    expect(
      metadataKeys.some((key) => key.includes(keyPart)),
      `audit metadata must not contain key part ${keyPart}`,
    ).toBeFalsy();
  }
}

export function expectResetAuditRow(row: AuditLogRow, fixture: ResetAuditFixture) {
  expect(row.entityType).toBe('User');
  expect(row.entityId).toBe(fixture.userId);
  expect(row.userId).toBeNull();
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
