// RTE: Invoices API auth user fixture creation.
// Boundary: test-only local user rows for auth/RBAC proof.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { UserRole } from './types';

export async function createUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
  fullName: string,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName,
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

  return user;
}
