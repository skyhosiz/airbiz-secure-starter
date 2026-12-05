// RTE: Self-contained fixture primitives for MFA setup UI E2E.
// Boundary: creates local/dev test rows only; does not expose MFA secrets.
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import * as argon2 from '../../../../api/node_modules/argon2';
import { getRepoRoot } from '../safety-gate';
import { mfaSetupUiState } from './state';
import type { LoginCredentials, PrismaClientLike, UserRole } from './types';

export function createMfaSetupUiPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}

async function hashPassword(password: string) {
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

export function uniqueMfaSetupUiSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

export function buildMfaSetupUiCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueMfaSetupUiSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Setup-${suffix}-Aa1!`,
  };
}

export async function createMfaSetupUiUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA Setup UI ${role}`,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true, email: true },
  });

  mfaSetupUiState.createdUserIds.push(user.id);
  return user;
}
