// RTE: Fixture setup for pending payment review queue E2E.
// Boundary: creates test-only branches, users, invoices, payments, and payment intents.
import { createPaymentFixtureUser } from '../payment-e2e-fixture-factory';
import { createPrismaClient, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { createPendingInvoiceFixture } from './invoice-fixtures';
import { assertPendingPaymentReviewQueueSafetyGate } from './safety';
import {
  pendingPaymentReviewQueueState,
  setPendingPaymentReviewQueueBlocker,
} from './state';
import type { PendingPaymentReviewPrismaClientLike } from './types';

function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-pending-review-${suffix}@example.com`,
    password: `PendingReview-${role}-${suffix}-Aa1!`,
  };
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `pending-review-a-${suffix}`;
  const branchBId = `pending-review-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner', suffix);
  const technicianCredentials = buildCredentials('technician', suffix);
  const branchBAccountantCredentials = buildCredentials('accountant-b', suffix);
  const prisma = createPrismaClient<PendingPaymentReviewPrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Pending Review A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Pending Review B ${suffix}` }, select: { id: true } });
      pendingPaymentReviewQueueState.createdBranchIds.push(branchA.id, branchB.id);
      await createPaymentFixtureUser(transaction, pendingPaymentReviewQueueState, branchA.id, 'OWNER', ownerCredentials, 'E2E OWNER Pending Review');
      await createPaymentFixtureUser(transaction, pendingPaymentReviewQueueState, branchA.id, 'TECHNICIAN', technicianCredentials, 'E2E TECHNICIAN Pending Review');
      await createPaymentFixtureUser(transaction, pendingPaymentReviewQueueState, branchB.id, 'ACCOUNTANT', branchBAccountantCredentials, 'E2E ACCOUNTANT Pending Review');

      const fixtureTransaction = transaction as PendingPaymentReviewPrismaClientLike;
      pendingPaymentReviewQueueState.branchAInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'A');
      pendingPaymentReviewQueueState.duplicateInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'DUPLICATE', {
        duplicatePendingPaymentCount: 1,
      });
      pendingPaymentReviewQueueState.amountMismatchInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'MISMATCH', {
        paymentAmount: 900,
      });
      pendingPaymentReviewQueueState.expiredIntentInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'EXPIRED', {
        paymentIntentStatus: 'EXPIRED',
        paymentIntentExpiresAt: new Date(Date.now() - 60 * 1000),
      });
      pendingPaymentReviewQueueState.branchBInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchB.id, suffix, 'B');
      pendingPaymentReviewQueueState.ownerCredentials = ownerCredentials;
      pendingPaymentReviewQueueState.technicianCredentials = technicianCredentials;
      pendingPaymentReviewQueueState.branchBAccountantCredentials = branchBAccountantCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupPendingPaymentReviewQueueFixtures() {
  const blocker = await assertPendingPaymentReviewQueueSafetyGate();

  if (blocker) {
    setPendingPaymentReviewQueueBlocker(blocker);
    return;
  }

  await createFixtures();
}
