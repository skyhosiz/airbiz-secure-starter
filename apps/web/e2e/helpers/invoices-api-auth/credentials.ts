// RTE: Invoices API auth E2E credential and date helpers.
// Boundary: deterministic local fixture helper values only.
import { type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';

export function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

export function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Invoices-${suffix}-Aa1!`,
  };
}
