// RTE: Applies a narrow in-memory attempt limit to required password reset completion.
// Boundary: reset-completion attempts only; does not modify global API rate limits or persist attempt data.
const RESET_COMPLETION_WINDOW_MS = 15 * 60 * 1000;
const RESET_COMPLETION_MAX_ATTEMPTS = 5;

const attemptsByKey = new Map<string, number[]>();

export function consumeRequiredResetAttempt(key: string, now = Date.now()) {
  const windowStart = now - RESET_COMPLETION_WINDOW_MS;
  const recentAttempts = (attemptsByKey.get(key) ?? []).filter((attemptedAt) => attemptedAt > windowStart);

  if (recentAttempts.length >= RESET_COMPLETION_MAX_ATTEMPTS) {
    attemptsByKey.set(key, recentAttempts);
    return false;
  }

  attemptsByKey.set(key, [...recentAttempts, now]);
  return true;
}
