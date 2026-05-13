// RTE: Fixture setup for the customer payment happy-path E2E.
// Boundary: creates test-only branch, owner, job, and invoice records.
import {
  createInvoiceWorkOrderFixture,
  createPaymentFixtureUser,
  futureDate,
  type PaymentFixturePrismaClientLike,
} from '../payment-e2e-fixture-factory';
import { createPrismaClient, type LoginCredentials, uniqueSuffix } from '../self-contained-fixtures';
import { assertCustomerPaymentHappyPathSafetyGate } from './safety';
import {
  customerPaymentHappyPathState,
  setCustomerPaymentHappyPathBlocker,
} from './state';
import type { CustomerPaymentHappyPathPrismaClientLike } from './types';

function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `owner-customer-pay-happy-${suffix}@example.com`,
    password: `CustomerPayHappy-${suffix}-Aa1!`,
  };
}

async function createOwner(prisma: PaymentFixturePrismaClientLike, branchId: string, credentials: LoginCredentials) {
  await createPaymentFixtureUser(
    prisma,
    customerPaymentHappyPathState,
    branchId,
    'OWNER',
    credentials,
    'E2E Owner Customer Payment Happy Path',
  );
}

async function createInvoiceFixture(prisma: PaymentFixturePrismaClientLike, branchId: string, suffix: string) {
  const invoice = await createInvoiceWorkOrderFixture(prisma, customerPaymentHappyPathState, branchId, {
    customerFullName: `E2E Happy Path Customer ${suffix}`,
    customerNotes: `internal notes must not render ${suffix}`,
    serviceLocationLabel: `Happy path safe location ${suffix}`,
    serviceLocationAddressLine1: `Internal address ${suffix}`,
    serviceType: `Aircon cleaning happy path ${suffix}`,
    scheduledStart: futureDate(24 * 60 * 60 * 1000),
    problemSummary: `internal problem summary must not render ${suffix}`,
    technicianNotes: `private technician notes must not render ${suffix}`,
    internalCost: 111,
    customerPrice: 222,
    invoiceNumber: `INV-HAPPY-PATH-${suffix}`.toUpperCase().slice(0, 64),
    invoiceStatus: 'ISSUED',
    subtotal: 1000,
    taxAmount: 70,
    total: 1070,
    issuedAt: new Date(),
    dueAt: futureDate(7 * 24 * 60 * 60 * 1000),
  });

  return { branchId, invoiceId: invoice.invoiceId, invoiceNumber: invoice.invoiceNumber };
}

async function createCustomerPaymentHappyPathFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `customer-pay-happy-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<CustomerPaymentHappyPathPrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Airbiz Happy Path ${suffix}` },
        select: { id: true },
      });
      customerPaymentHappyPathState.createdBranchIds.push(branch.id);
      await createOwner(transaction, branch.id, ownerCredentials);
      customerPaymentHappyPathState.invoice = await createInvoiceFixture(transaction, branch.id, suffix);
      customerPaymentHappyPathState.ownerCredentials = ownerCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupCustomerPaymentHappyPathFixtures() {
  const blocker = await assertCustomerPaymentHappyPathSafetyGate();

  if (blocker) {
    setCustomerPaymentHappyPathBlocker(blocker);
    return;
  }

  await createCustomerPaymentHappyPathFixtures();
}
