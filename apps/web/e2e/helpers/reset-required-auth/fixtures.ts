// RTE: Reset-required auth E2E user fixture creation.
// Boundary: local/dev test fixture creation only; caller must pass safety gate first.
import { hashPassword } from '../self-contained-fixtures';
import type { ResetUserPrismaLike } from './prisma-types';
import type { UserRole } from './types';

export async function createUserFixture(
  prisma: ResetUserPrismaLike,
  createdUserIds: string[],
  branchId: string,
  role: UserRole,
  email: string,
  password: string,
  fullName: string,
) {
  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName,
      email,
      passwordHash,
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true, email: true },
  });

  createdUserIds.push(user.id);

  return user;
}
