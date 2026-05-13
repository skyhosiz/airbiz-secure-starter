// RTE: Fixture setup for staff payment-link controls E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildCredentials, createUserFixture } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';

export async function createStaffPaymentLinkControlsFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `staff-pay-link-${suffix}`;
  const ownerCredentials = buildCredentials('owner-staff-pay-link', suffix);
  const technicianCredentials = buildCredentials('technician-staff-pay-link', suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Airbiz Staff Pay Link ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createUserFixture(transaction, branch.id, 'OWNER', ownerCredentials);
      await createUserFixture(transaction, branch.id, 'TECHNICIAN', technicianCredentials);

      setupState.invoice = await createInvoiceFixture(transaction, branch.id, suffix);
      setupState.ownerCredentials = ownerCredentials;
      setupState.technicianCredentials = technicianCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}
