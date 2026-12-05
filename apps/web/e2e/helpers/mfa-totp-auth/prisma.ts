// RTE: MFA TOTP auth E2E Prisma client loader.
// Boundary: local/dev E2E helper only; does not alter Prisma schema or production code.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { getRepoRoot } from '../safety-gate';
import type { PrismaClientLike } from './prisma-types';

export function createMfaTotpPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}
