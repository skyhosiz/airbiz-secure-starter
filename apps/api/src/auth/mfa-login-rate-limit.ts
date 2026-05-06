// RTE: Applies narrow in-memory attempt limits to TOTP MFA verification flows.
// Boundary: MFA attempts only; key space is separate from reset-completion limiting and global API rate limiting.
const MFA_ATTEMPT_WINDOW_MS = 15 * 60 * 1000;
const MFA_MAX_ATTEMPTS = 5;
const PRUNE_INTERVAL_MS = 60 * 1000;

const attemptsByKey = new Map<string, number[]>();
let lastPrunedAt = 0;

function pruneExpiredMfaAttempts(now: number) {
  if (now - lastPrunedAt < PRUNE_INTERVAL_MS) {
    return;
  }

  lastPrunedAt = now;
  const windowStart = now - MFA_ATTEMPT_WINDOW_MS;

  for (const [key, attempts] of attemptsByKey.entries()) {
    const recentAttempts = attempts.filter((attemptedAt) => attemptedAt > windowStart);

    if (recentAttempts.length === 0) {
      attemptsByKey.delete(key);
      continue;
    }

    attemptsByKey.set(key, recentAttempts);
  }
}

function consumeMfaAttempt(key: string) {
  const now = Date.now();
  pruneExpiredMfaAttempts(now);

  const windowStart = now - MFA_ATTEMPT_WINDOW_MS;
  const recentAttempts = (attemptsByKey.get(key) ?? []).filter((attemptedAt) => attemptedAt > windowStart);

  if (recentAttempts.length >= MFA_MAX_ATTEMPTS) {
    attemptsByKey.set(key, recentAttempts);
    return false;
  }

  attemptsByKey.set(key, [...recentAttempts, now]);
  return true;
}

function clearMfaAttempts(key: string) {
  attemptsByKey.delete(key);
}

export function consumeMfaLoginAttempt(userId: string) {
  return consumeMfaAttempt(`mfa-login:${userId}`);
}

export function clearMfaLoginAttempts(userId: string) {
  clearMfaAttempts(`mfa-login:${userId}`);
}

export function consumeMfaRecoveryLoginAttempt(userId: string) {
  return consumeMfaAttempt(`mfa-recovery-login:${userId}`);
}

export function clearMfaRecoveryLoginAttempts(userId: string) {
  clearMfaAttempts(`mfa-recovery-login:${userId}`);
}

export function consumeMfaEnableAttempt(userId: string) {
  return consumeMfaAttempt(`mfa-enable:${userId}`);
}

export function clearMfaEnableAttempts(userId: string) {
  clearMfaAttempts(`mfa-enable:${userId}`);
}
