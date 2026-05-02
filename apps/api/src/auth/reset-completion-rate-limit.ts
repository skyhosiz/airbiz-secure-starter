// RTE: Applies a narrow in-memory attempt limit to required password reset completion.
// Boundary: reset-completion attempts only; does not modify global API rate limits or persist attempt data.
const RESET_COMPLETION_WINDOW_MS = 15 * 60 * 1000;
const RESET_COMPLETION_MAX_ATTEMPTS = 5;
const PRUNE_INTERVAL_MS = 60 * 1000;

const attemptsByKey = new Map<string, number[]>();
let lastPrunedAt = 0;

function pruneExpiredResetAttempts(now: number) {
  if (now - lastPrunedAt < PRUNE_INTERVAL_MS) {
    return;
  }

  lastPrunedAt = now;
  const windowStart = now - RESET_COMPLETION_WINDOW_MS;

  for (const [key, attempts] of attemptsByKey.entries()) {
    const recentAttempts = attempts.filter((attemptedAt) => attemptedAt > windowStart);

    if (recentAttempts.length === 0) {
      attemptsByKey.delete(key);
      continue;
    }

    attemptsByKey.set(key, recentAttempts);
  }
}

export function consumeRequiredResetAttempt(key: string) {
  const now = Date.now();
  pruneExpiredResetAttempts(now);

  const windowStart = now - RESET_COMPLETION_WINDOW_MS;
  const recentAttempts = (attemptsByKey.get(key) ?? []).filter((attemptedAt) => attemptedAt > windowStart);

  if (recentAttempts.length >= RESET_COMPLETION_MAX_ATTEMPTS) {
    attemptsByKey.set(key, recentAttempts);
    return false;
  }

  attemptsByKey.set(key, [...recentAttempts, now]);
  return true;
}
