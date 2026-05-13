// RTE: Fixture setup for payment slip storage hardening E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildOwnerCredentials, createOwner } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { recordBlocker, setupState } from './state';

export async function createPaymentSlipStorageHardeningFixtures() {
  if (!(await assertFixtureSafetyGate())) {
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
  const branchId = `slip-hardening-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const branch = await prisma.branch.create({ data: { id: branchId, name: `Airbiz Slip Hardening ${suffix}` }, select: { id: true } });
    setupState.createdBranchIds.push(branch.id);

    await createOwner(prisma, branch.id, ownerCredentials);

    setupState.staffInvoice = await createInvoiceFixture(prisma, branch.id, suffix, 'staff');
    setupState.publicInvoice = await createInvoiceFixture(prisma, branch.id, suffix, 'public');
    setupState.rejectedInvoice = await createInvoiceFixture(prisma, branch.id, suffix, 'reject');
    setupState.branchId = branch.id;
    setupState.ownerCredentials = ownerCredentials;
  } finally {
    await prisma.$disconnect();
  }
}
