// RTE: Customer payment page E2E staff credential fixtures.
// Boundary: test user setup only.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';

export function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `owner-customer-pay-page-${suffix}@example.com`,
    password: `CustomerPayPage-${suffix}-Aa1!`,
  };
}

export async function createOwner(prisma: PrismaClientLike, branchId: string, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: 'E2E Owner Customer Payment Page',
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
