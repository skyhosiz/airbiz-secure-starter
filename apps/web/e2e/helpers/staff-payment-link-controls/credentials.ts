// RTE: User fixture helpers for staff payment-link controls E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { UserRole } from './types';

export function buildCredentials(prefix: string, suffix: string): LoginCredentials {
  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `StaffPaymentLink-${suffix}-Aa1!`,
  };
}

export async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Staff Payment Link`,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true },
  });

  setupState.createdUserIds.push(user.id);
}
