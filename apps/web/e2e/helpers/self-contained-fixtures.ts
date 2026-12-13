// RTE: Generic primitives for self-contained E2E fixtures.
// Boundary: test helper only; does not create app data, bypass auth, or print secrets.
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import * as argon2 from '../../../api/node_modules/argon2';
import { getRepoRoot } from './safety-gate';

export type LoginCredentials = {
  email: string;
  password: string;
};

export function createPrismaClient<TPrismaClient>() {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule(prismaModulePath) as { PrismaClient: new () => TPrismaClient };

  return new prismaModule.PrismaClient();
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

export function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

export function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `RemindersApi-${suffix}-Aa1!`,
  };
}
