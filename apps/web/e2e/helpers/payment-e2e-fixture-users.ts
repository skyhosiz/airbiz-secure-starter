// RTE: Shared user fixture primitive for invoice/payment E2E setup.
// Boundary: creates test users only through supplied local/dev Prisma client.
import { hashPassword, type LoginCredentials } from './self-contained-fixtures';
import type { PaymentFixturePrismaClientLike } from './payment-e2e-fixture-prisma';
import type { PaymentFixtureIds, PaymentFixtureUserRole } from './payment-e2e-fixture-types';

export async function createPaymentFixtureUser(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  branchId: string,
  role: PaymentFixtureUserRole,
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
  ids.createdUserIds.push(user.id);

  return user;
}
