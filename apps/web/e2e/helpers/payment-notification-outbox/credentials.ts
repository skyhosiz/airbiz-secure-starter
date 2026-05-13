// RTE: User fixture helpers for payment notification outbox E2E.
// Boundary: creates local/dev test users only through supplied Prisma client.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { UserRole } from './types';

export function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-notification-outbox-${suffix}@example.com`,
    password: `PaymentNotificationOutbox-${role}-${suffix}-Aa1!`,
  };
}

export async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Payment Notification Outbox`,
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
