// RTE: Fixture setup for customer payment page E2E.
// Boundary: local/dev test data setup only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { buildOwnerCredentials, createOwner } from './credentials';
import { createInvoiceFixture } from './invoice-fixtures';
import { generatePublicPaymentToken } from './payment-links';
import type { PrismaClientLike } from './prisma-types';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';

export async function createCustomerPaymentPageFixtures({ request }: { request: APIRequestContext }) {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures(request);
}

async function createFixtures(request: APIRequestContext) {
  const suffix = uniqueSuffix();
  const branchId = `customer-pay-page-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const fixtures = await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({ data: { id: branchId, name: `Airbiz Public Pay ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branch.id);
      await createOwner(transaction, branch.id, ownerCredentials);

      return {
        primaryInvoice: await createInvoiceFixture(transaction, branch.id, suffix, 'A'),
        validationInvoice: await createInvoiceFixture(transaction, branch.id, suffix, 'B'),
        expiredInvoice: await createInvoiceFixture(transaction, branch.id, suffix, 'C'),
        revokedInvoice: await createInvoiceFixture(transaction, branch.id, suffix, 'D'),
      };
    });

    setupState.branchId = branchId;
    setupState.ownerCredentials = ownerCredentials;
    await authenticateApiRequest(request, ownerCredentials);
    setupState.primaryInvoice = { ...fixtures.primaryInvoice, token: await generatePublicPaymentToken(request, fixtures.primaryInvoice.id) };
    setupState.validationInvoice = { ...fixtures.validationInvoice, token: await generatePublicPaymentToken(request, fixtures.validationInvoice.id) };
    setupState.expiredToken = await generatePublicPaymentToken(request, fixtures.expiredInvoice.id);
    setupState.revokedToken = await generatePublicPaymentToken(request, fixtures.revokedInvoice.id);

    await prisma.invoice.update({ where: { id: fixtures.expiredInvoice.id }, data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60 * 1000) }, select: { id: true } });
    const revokeResponse = await request.patch(`${getApiURL()}/invoices/${fixtures.revokedInvoice.id}/public-payment-link/revoke`);
    expect(revokeResponse.status()).toBe(200);
  } finally {
    await prisma.$disconnect();
  }
}
