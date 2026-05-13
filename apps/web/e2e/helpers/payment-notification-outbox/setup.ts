// RTE: Fixture setup for payment notification outbox E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildCredentials, createUserFixture } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import { createPendingPaymentFixture } from './payment-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';

export async function createPaymentNotificationOutboxFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `payment-notification-outbox-a-${suffix}`;
  const branchBId = `payment-notification-outbox-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner', suffix);
  const branchBAccountantCredentials = buildCredentials('accountant-b', suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Payment Notification Outbox A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Payment Notification Outbox B ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      await createUserFixture(transaction, branchA.id, 'OWNER', ownerCredentials);
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBAccountantCredentials);
      setupState.linkInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'LINK');
      setupState.publicUploadInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'PUBLIC');
      setupState.staffSubmitInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'STAFF');
      const verifyInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'VERIFY');
      setupState.verifyPayment = await createPendingPaymentFixture(transaction, verifyInvoice, 'verify');
      const rejectInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'REJECT');
      setupState.rejectPayment = await createPendingPaymentFixture(transaction, rejectInvoice, 'reject');
      setupState.branchBInvoice = await createInvoiceFixture(transaction, branchB.id, suffix, 'BRANCH-B');
      setupState.ownerCredentials = ownerCredentials;
      setupState.branchBAccountantCredentials = branchBAccountantCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}
