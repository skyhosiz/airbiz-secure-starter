// RTE: Payload guards for MFA TOTP auth E2E assertions.
// Boundary: test helper only; no network, database, or cookie mutation.
import type { AuthIdentity, MfaRequiredPayload, ResetRequiredPayload, TotpSetupPayload } from './types';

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

export function isTotpSetupPayload(value: unknown): value is TotpSetupPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<TotpSetupPayload>;
  return typeof payload.secret === 'string' && typeof payload.otpauthUrl === 'string';
}
