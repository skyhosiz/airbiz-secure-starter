// RTE: User fixture helpers for payment slip storage hardening E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';

export function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `slip-hardening-owner-${suffix}@example.com`,
    password: `SlipHardening-${suffix}-Aa1!`,
  };
}

export async function createOwner(prisma: PrismaClientLike, branchId: string, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: 'Slip Storage Hardening Owner',
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role: 'OWNER',
      isActive: true,
    },
    select: { id: true },
  });
  setupState.createdUserIds.push(user.id);
}
