// RTE: MFA TOTP auth E2E credential and password hash helpers.
// Boundary: generated credentials stay in memory and are never logged.
import { randomBytes } from 'node:crypto';
import * as argon2 from '../../../../api/node_modules/argon2';
import type { LoginCredentials } from './types';

export function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

export function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

export function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Mfa-${suffix}-Aa1!`,
  };
}

export async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  if (!passwordHash.startsWith('$argon2id$')) {
    throw new Error('password hash unavailable');
  }

  return passwordHash;
}
