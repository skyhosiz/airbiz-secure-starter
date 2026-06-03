// RTE: Fixture factories for notification events read API E2E.
// Boundary: creates isolated local/dev metadata rows only.
import { hashPassword, type LoginCredentials } from '../self-contained-fixtures';
import type { NotificationEventType, PrismaClientLike, UserRole } from './types';
import { notificationEventsApiAuthState } from './state';

export async function createUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Notification Events API`,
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
  notificationEventsApiAuthState.createdUserIds.push(user.id);
  return user;
}

export async function createEventFixture(
  prisma: PrismaClientLike,
  input: { branchId: string; type: NotificationEventType; entityId: string; suffix: string; createdByUserId: string },
) {
  const event = await prisma.notificationEvent.create({
    data: {
      branchId: input.branchId,
      type: input.type,
      entityType: 'PAYMENT',
      entityId: input.entityId,
      status: 'PENDING',
      dedupeKey: `notification-events-api-auth-${input.entityId}-${input.suffix}`,
      payloadJson: { eventVersion: 1, payloadSentinel: `private-payload-sentinel-${input.suffix}` },
      createdAt: input.type === 'PAYMENT_VERIFIED' ? new Date() : new Date(Date.now() - 60_000),
      updatedAt: new Date(),
      errorMessage: input.type === 'PAYMENT_SLIP_SUBMITTED' ? 'safe metadata error' : null,
      createdByUserId: input.createdByUserId,
    },
    select: { id: true, status: true, type: true },
  });
  notificationEventsApiAuthState.createdEventIds.push(event.id);
  return event;
}
