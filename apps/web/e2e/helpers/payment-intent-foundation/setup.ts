// RTE: Fixture setup for PaymentIntent foundation E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildCredentials, createUserFixture } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { recordBlocker, setupState } from './state';
import type { UserRole } from './types';

export async function createPaymentIntentFoundationFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    recordBlocker(blocker);
    return;
  }

  try {
    await createFixtures();
  } catch {
    recordBlocker('fixture-setup-failed');
  }
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `payment-intent-a-${suffix}`;
  const branchBId = `payment-intent-b-${suffix}`;
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Payment Intent A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Payment Intent B ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT'] as UserRole[]) {
        const credentials = buildCredentials(role, suffix);
        setupState.credentials[role] = credentials;
        await createUserFixture(transaction, branchA.id, role, credentials);
      }

      const branchBCredentials = buildCredentials('BRANCH_B_ACCOUNTANT', suffix);
      setupState.credentials.BRANCH_B_ACCOUNTANT = branchBCredentials;
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBCredentials);

      setupState.branchA = {
        id: branchA.id,
        linkInvoice: await createInvoiceFixture(transaction, branchA.id, suffix, 'link'),
        uploadInvoice: await createInvoiceFixture(transaction, branchA.id, suffix, 'upload'),
        expiryInvoice: await createInvoiceFixture(transaction, branchA.id, suffix, 'expiry'),
      };
      setupState.branchB = {
        id: branchB.id,
        linkInvoice: await createInvoiceFixture(transaction, branchB.id, suffix, 'cross'),
      };
    });
  } finally {
    await prisma.$disconnect();
  }
}
