// RTE: Reset-required completion case body.
// Boundary: auth reset assertions only; does not expose secrets in logs.
import { expect, type APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import {
  expectResetAuditRow,
  expectSafeAuditMetadata,
  expectWhitelistOnlyMetadata,
  readResetAuditRows,
  requireAuditMetadata,
  requireAuditRow,
} from './audit';
import { RESET_AUDIT_ACTIONS } from './constants';
import { isNormalAuthCookieSetHeader } from './cookies';
import { isResetRequiredPayload } from './payloads';
import { getResetFixtureOrSkip } from './state';

export async function completeResetAndRequireRelogin(request: APIRequestContext) {
  const fixture = getResetFixtureOrSkip();
  const apiURL = getApiURL();
  const invalidCurrentPasswordResponse = await request.post(`${apiURL}/auth/required-password-reset/complete`, {
    data: { email: fixture.email, currentPassword: `${fixture.temporaryPassword}-invalid`, newPassword: fixture.newPassword },
  });
  expect(invalidCurrentPasswordResponse.status()).toBe(401);

  const resetResponse = await request.post(`${apiURL}/auth/required-password-reset/complete`, {
    data: { email: fixture.email, currentPassword: fixture.temporaryPassword, newPassword: fixture.newPassword },
  });

  expect(resetResponse.status()).toBe(200);
  const resetSetCookieHeaders = resetResponse.headersArray().filter((header) => header.name.toLowerCase() === 'set-cookie').map((header) => header.value);
  expect(resetSetCookieHeaders.some((header) => isNormalAuthCookieSetHeader(header))).toBeFalsy();

  const resetPayload = (await resetResponse.json()) as { message?: unknown };
  expect(resetPayload.message).toBe('Password reset complete. Please log in again.');

  const staleSessionAfterResetResponse = await request.get(`${apiURL}/auth/me`, {
    headers: { Cookie: fixture.staleCookieHeader },
  });
  expect(staleSessionAfterResetResponse.status()).toBe(401);

  const meBeforeReloginResponse = await request.get(`${apiURL}/auth/me`);
  expect(meBeforeReloginResponse.status()).toBe(401);

  const oldPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: fixture.email, password: fixture.temporaryPassword },
  });
  expect(oldPasswordLoginResponse.status()).toBe(401);

  const newPasswordLoginResponse = await request.post(`${apiURL}/auth/login`, {
    data: { email: fixture.email, password: fixture.newPassword },
  });
  expect(newPasswordLoginResponse.status()).toBe(200);
  expect(
    newPasswordLoginResponse
      .headersArray()
      .some((header) => header.name.toLowerCase() === 'set-cookie' && isNormalAuthCookieSetHeader(header.value)),
    'new password login should issue a normal auth session cookie',
  ).toBeTruthy();

  const newPasswordLoginPayload: unknown = await newPasswordLoginResponse.json();
  expect(isResetRequiredPayload(newPasswordLoginPayload), 'new password login should not return resetRequired').toBeFalsy();

  const meResponse = await request.get(`${apiURL}/auth/me`);
  expect(meResponse.status()).toBe(200);
  await expectResetAuditTrail(fixture);
}

async function expectResetAuditTrail(fixture: ReturnType<typeof getResetFixtureOrSkip>) {
  const auditRows = await readResetAuditRows(fixture.userId);
  const challengeRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.loginChallenge);
  const failedRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.failed);
  const completedRow = requireAuditRow(auditRows, RESET_AUDIT_ACTIONS.completed);

  expectResetAuditRow(challengeRow, fixture);
  const challengeMetadata = requireAuditMetadata(challengeRow);
  expectWhitelistOnlyMetadata(challengeMetadata, ['role', 'resetRequired', 'resetExpired']);
  expect(challengeMetadata.role).toBe('OWNER');
  expect(challengeMetadata.resetRequired).toBe(true);
  expect(typeof challengeMetadata.resetExpired).toBe('boolean');
  expect(challengeMetadata.resetExpired).toBe(false);
  expectSafeAuditMetadata(challengeMetadata, fixture);

  expectResetAuditRow(failedRow, fixture);
  const failedMetadata = requireAuditMetadata(failedRow);
  expectWhitelistOnlyMetadata(failedMetadata, ['reason', 'role']);
  expect(failedMetadata.reason).toBe('invalid_or_unknown');
  expect(failedMetadata.role).toBe('OWNER');
  expectSafeAuditMetadata(failedMetadata, fixture);

  expectResetAuditRow(completedRow, fixture);
  const completedMetadata = requireAuditMetadata(completedRow);
  expectWhitelistOnlyMetadata(completedMetadata, ['role', 'resetRequiredCleared']);
  expect(completedMetadata.role).toBe('OWNER');
  expect(completedMetadata.resetRequiredCleared).toBe(true);
  expectSafeAuditMetadata(completedMetadata, fixture);
}
