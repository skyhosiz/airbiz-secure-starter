// RTE: Invoices API auth E2E setup.
// Boundary: fixture bootstrap only; no assertions for test behavior.
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { createBranchBInvoiceAndPayment, createBranchFixture } from './branch-fixtures';
import { buildCredentials } from './credentials';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';
import { createUserFixture } from './user-fixtures';

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `invoice-branch-a-${suffix}`;
  const branchBId = `invoice-branch-b-${suffix}`;
  const accountantCredentials = buildCredentials('accountant-invoices-e2e');
  const technicianCredentials = buildCredentials('technician-invoices-e2e');
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Invoice Branch A ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchA.id);

      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Invoice Branch B ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchB.id);

      await createUserFixture(transaction, branchA.id, 'ACCOUNTANT', accountantCredentials, `Invoice Accountant ${suffix}`);
      await createUserFixture(transaction, branchA.id, 'TECHNICIAN', technicianCredentials, `Invoice Technician ${suffix}`);

      setupState.branchA = await createBranchFixture(transaction, branchA.id, suffix, 'Branch A');
      setupState.branchB = await createBranchFixture(transaction, branchB.id, suffix, 'Branch B');
      await createBranchBInvoiceAndPayment(transaction, setupState.branchB, suffix);
      setupState.accountantCredentials = accountantCredentials;
      setupState.technicianCredentials = technicianCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupInvoicesApiAuthFixtures() {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  try {
    await createSelfContainedFixtures();
  } catch {
    setSetupBlocker('fixture-setup-failed');
  }
}
