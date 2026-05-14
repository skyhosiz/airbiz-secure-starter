// RTE: MFA TOTP auth E2E fixture creation.
// Boundary: local/dev test fixture creation only; caller must pass safety gate first.
import { hashPassword } from './credentials';
import type { PrismaClientLike } from './prisma-types';
import { setupState } from './state';
import type { LoginCredentials, UserRole } from './types';

export async function createUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `MFA E2E ${role}`,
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
  setupState.createdUserIds.push(user.id);

  return user;
}
