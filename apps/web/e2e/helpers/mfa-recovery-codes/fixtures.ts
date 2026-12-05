// RTE: Self-contained fixture primitives for MFA recovery code E2E.
// Boundary: creates local/dev test rows only; never logs recovery codes.
import { randomBytes } from 'node:crypto';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import * as argon2 from '../../../../api/node_modules/argon2';
import { getRepoRoot } from '../safety-gate';
import type { PrismaClientLike } from './prisma-types';
import { mfaRecoveryCodeState } from './state';
import type { LoginCredentials, UserRole } from './types';

export function createMfaRecoveryCodePrismaClient(): PrismaClientLike {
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

export function uniqueMfaRecoveryCodeSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

export function buildMfaRecoveryCodeCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueMfaRecoveryCodeSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Recovery-${suffix}-Aa1!`,
  };
}

export async function createMfaRecoveryUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA Recovery ${role}`,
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

  mfaRecoveryCodeState.createdUserIds.push(user.id);
  return user;
}
