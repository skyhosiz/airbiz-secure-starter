import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildCredentials, createUserFixture } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';
import type { UserRole } from './types';

export async function createCustomerPaymentLinkApiFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `customer-pay-link-a-${suffix}`;
  const branchBId = `customer-pay-link-b-${suffix}`;
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Airbiz Branch A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Airbiz Branch B ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT', 'DISPATCHER', 'TECHNICIAN'] as UserRole[]) {
        const credentials = buildCredentials(role, suffix);
        setupState.credentials[role] = credentials;
        await createUserFixture(transaction, branchA.id, role, credentials);
      }

      const branchBCredentials = buildCredentials('BRANCH_B_ACCOUNTANT', suffix);
      setupState.credentials.BRANCH_B_ACCOUNTANT = branchBCredentials;
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBCredentials);

      setupState.branchA = await createInvoiceFixture(transaction, branchA.id, suffix, 'A');
      setupState.branchB = await createInvoiceFixture(transaction, branchB.id, suffix, 'B');
    });
  } finally {
    await prisma.$disconnect();
  }
}
