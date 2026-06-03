// RTE: Setup for notification events read API E2E fixtures.
// Boundary: local/dev test data setup only; no app behavior changes.
import { buildCredentials, createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { createEventFixture, createUserFixture } from './fixtures';
import { assertNotificationEventsApiAuthSafetyGate } from './safety';
import { notificationEventsApiAuthState, setNotificationEventsApiAuthBlocker } from './state';
import type { PrismaClientLike } from './types';

export async function setupNotificationEventsApiAuthFixtures() {
  const blocker = await assertNotificationEventsApiAuthSafetyGate();

  if (blocker) {
    setNotificationEventsApiAuthBlocker(blocker);
    return;
  }

  try {
    await createNotificationEventsApiAuthFixtures();
  } catch {
    setNotificationEventsApiAuthBlocker('fixture-setup-failed');
  }
}

async function createNotificationEventsApiAuthFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `notification-events-api-a-${suffix}`;
  const branchBId = `notification-events-api-b-${suffix}`;
  const prisma = createPrismaClient<PrismaClientLike>();
  const state = notificationEventsApiAuthState;

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Notification Events API A ${suffix}` },
        select: { id: true },
      });
      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Notification Events API B ${suffix}` },
        select: { id: true },
      });
      state.createdBranchIds.push(branchA.id, branchB.id);
      state.ownerCredentials = buildCredentials('owner-notification-events-api');
      state.adminCredentials = buildCredentials('admin-notification-events-api');
      state.technicianCredentials = buildCredentials('technician-notification-events-api');
      state.accountantCredentials = buildCredentials('accountant-notification-events-api');
      const owner = await createUserFixture(transaction, branchA.id, 'OWNER', state.ownerCredentials);
      await createUserFixture(transaction, branchA.id, 'ADMIN', state.adminCredentials);
      await createUserFixture(transaction, branchA.id, 'TECHNICIAN', state.technicianCredentials);
      await createUserFixture(transaction, branchA.id, 'ACCOUNTANT', state.accountantCredentials);
      const branchBUser = await createUserFixture(
        transaction,
        branchB.id,
        'OWNER',
        buildCredentials('owner-notification-events-api-b'),
      );
      state.branchAEvent = await createEventFixture(transaction, {
        branchId: branchA.id,
        type: 'PAYMENT_VERIFIED',
        entityId: `payment-new-${suffix}`,
        suffix,
        createdByUserId: owner.id,
      });
      state.branchAOldEvent = await createEventFixture(transaction, {
        branchId: branchA.id,
        type: 'PAYMENT_SLIP_SUBMITTED',
        entityId: `payment-old-${suffix}`,
        suffix,
        createdByUserId: owner.id,
      });
      state.branchBEvent = await createEventFixture(transaction, {
        branchId: branchB.id,
        type: 'PAYMENT_REJECTED',
        entityId: `payment-branch-b-${suffix}`,
        suffix,
        createdByUserId: branchBUser.id,
      });
    });
  } finally {
    await prisma.$disconnect();
  }
}
