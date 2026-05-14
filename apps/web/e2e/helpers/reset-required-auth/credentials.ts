// RTE: Reset-required auth E2E credential builders and optional env fallback readers.
// Boundary: test-only helpers; generated passwords stay in memory and are never logged.
import { type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';

export function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function isPlaceholderValue(value: string) {
  const trimmed = value.trim();
  return !trimmed || (trimmed.startsWith('<') && trimmed.endsWith('>'));
}

function isValidEmailValue(value: string) {
  return !isPlaceholderValue(value) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function readOptionalCredentials(
  primaryEmailName: string,
  fallbackEmailName: string,
  primaryPasswordName: string,
  fallbackPasswordName: string,
): LoginCredentials | null {
  const email = readEnv(primaryEmailName) || readEnv(fallbackEmailName);
  const password = readEnv(primaryPasswordName) || readEnv(fallbackPasswordName);

  if (!isValidEmailValue(email) || isPlaceholderValue(password)) {
    return null;
  }

  return { email, password };
}

export function readDispatcherEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_AUTH_EMAIL',
    'AUTH_SEED_DISPATCHER_EMAIL',
    'PLAYWRIGHT_AUTH_PASSWORD',
    'AUTH_SEED_DISPATCHER_TEMP_PASSWORD',
  );
}

export function readTechnicianEnvCredentials() {
  return readOptionalCredentials(
    'PLAYWRIGHT_TECHNICIAN_AUTH_EMAIL',
    'AUTH_SEED_TECHNICIAN_EMAIL',
    'PLAYWRIGHT_TECHNICIAN_AUTH_PASSWORD',
    'AUTH_SEED_TECHNICIAN_TEMP_PASSWORD',
  );
}

export function buildUniqueResetFixtureIdentity() {
  const suffix = uniqueSuffix();

  return {
    email: `reset-owner-e2e-${suffix}@example.com`,
    temporaryPassword: `Tmp-${suffix}-Aa1!`,
    newPassword: `New-${suffix}-Bb2!`,
  };
}

export function buildUniqueLoginFixtureIdentity(prefix: 'reset-dispatcher-e2e' | 'reset-technician-e2e') {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Login-${suffix}-Aa1!`,
  };
}
