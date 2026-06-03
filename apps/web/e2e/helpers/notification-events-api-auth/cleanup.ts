// RTE: Cleanup for notification events read API E2E fixtures.
// Boundary: deletes only rows tracked by this test setup.
import { createPrismaClient } from '../self-contained-fixtures';
import { notificationEventsApiAuthState } from './state';
import type { PrismaClientLike } from './types';

async function deactivateCreatedUsers() {
  const state = notificationEventsApiAuthState;
  if (state.createdUserIds.length === 0) {
    return;
  }

  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.user.updateMany({ where: { id: { in: state.createdUserIds } }, data: { isActive: false } });
  } catch {
    console.warn('[notification-events-api-auth] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

export async function cleanupNotificationEventsApiAuthFixtures() {
  const state = notificationEventsApiAuthState;
  if (state.createdBranchIds.length === 0 && state.createdEventIds.length === 0) {
    state.cleanup = 'not-needed';
    return;
  }

  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const trackedEntityIds = [...state.createdBranchIds, ...state.createdUserIds, ...state.createdEventIds];
    await prisma.auditLog.deleteMany({
      where: { OR: [{ userId: { in: state.createdUserIds } }, { entityId: { in: trackedEntityIds } }] },
    });
    await prisma.notificationEvent.deleteMany({ where: { id: { in: state.createdEventIds } } });
    await prisma.user.deleteMany({ where: { id: { in: state.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: state.createdBranchIds } } });
    state.cleanup = 'completed';
  } catch {
    state.cleanup = 'incomplete';
    console.warn('[notification-events-api-auth] cleanup warning: fixture delete was incomplete');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}
