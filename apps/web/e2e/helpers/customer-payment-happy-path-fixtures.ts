// RTE: Self-contained fixtures for the customer payment portal happy-path E2E.
// Boundary: test fixture plumbing only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, bank APIs, or storage migration.
import { expect, test } from '@playwright/test';
import {
  assertPaymentFixtureSafetyGate,
  createInvoiceWorkOrderFixture,
  createPaymentFixtureUser,
  deleteCreatedPaymentFixtureRows,
  futureDate,
  type PaymentFixtureIds,
  type PaymentFixturePrismaClientLike,
} from './payment-e2e-fixture-factory';
import { createPrismaClient, type LoginCredentials, uniqueSuffix } from './self-contained-fixtures';

type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

export type CustomerPaymentHappyPathInvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

export type CustomerPaymentHappyPathStaffInvoiceResponse = {
  status: InvoiceStatus;
};

type CustomerPaymentHappyPathState = {
  id: string;
  status: InvoiceStatus;
  payments: Array<{ id: string; status: PaymentStatus; invoiceId: string }>;
};

type SetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  invoice: CustomerPaymentHappyPathInvoiceFixture | null;
};

type PrismaClientLike = PaymentFixturePrismaClientLike & {
  invoice: PaymentFixturePrismaClientLike['invoice'] & {
    findUnique(args: {
      where: { id: string };
      select: {
        id: true;
        status: true;
        payments: {
          orderBy: { createdAt: 'desc' };
          take: 1;
          select: { id: true; status: true; invoiceId: true };
        };
      };
    }): Promise<{ id: string; status: InvoiceStatus; payments: Array<{ id: string; status: PaymentStatus; invoiceId: string }> } | null>;
  };
  auditLog: NonNullable<PaymentFixturePrismaClientLike['auditLog']>;
  notificationEvent: NonNullable<PaymentFixturePrismaClientLike['notificationEvent']>;
};

const ALLOWED_DIRTY_PATHS = new Set([
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'prisma/schema.prisma',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/helpers/customer-payment-happy-path-fixtures.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
]);

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  invoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
};

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[customer-payment-happy-path] skipped: ${reason}`);
}

async function assertFixtureSafetyGate() {
  return assertPaymentFixtureSafetyGate(ALLOWED_DIRTY_PATHS);
}

function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `owner-customer-pay-happy-${suffix}@example.com`,
    password: `CustomerPayHappy-${suffix}-Aa1!`,
  };
}

async function createOwner(prisma: PaymentFixturePrismaClientLike, branchId: string, credentials: LoginCredentials) {
  await createPaymentFixtureUser(prisma, setupState, branchId, 'OWNER', credentials, 'E2E Owner Customer Payment Happy Path');
}

async function createInvoiceFixture(prisma: PaymentFixturePrismaClientLike, branchId: string, suffix: string) {
  const invoice = await createInvoiceWorkOrderFixture(prisma, setupState, branchId, {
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

  return {
    branchId,
    invoiceId: invoice.invoiceId,
    invoiceNumber: invoice.invoiceNumber,
  };
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `customer-pay-happy-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Airbiz Happy Path ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createOwner(transaction, branch.id, ownerCredentials);

      setupState.invoice = await createInvoiceFixture(transaction, branch.id, suffix);
      setupState.ownerCredentials = ownerCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function cleanupFixtures() {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, setupState, {
      deleteAuditLogs: true,
      deleteNotificationEvents: true,
      paymentDeleteMode: 'invoiceIds',
    });
    setupState.cleanup = 'completed';
  } catch {
    setupState.cleanup = 'incomplete';
    await prisma.user.updateMany({ where: { id: { in: setupState.createdUserIds } }, data: { isActive: false } }).catch(() => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupCustomerPaymentHappyPathFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
}

export async function cleanupCustomerPaymentHappyPathFixtures() {
  if (!setupState.blocker) {
    await cleanupFixtures();
  }
}

export function getCustomerPaymentHappyPathFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment happy path fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.invoice, 'invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    invoice: setupState.invoice as CustomerPaymentHappyPathInvoiceFixture,
  };
}

export async function findCustomerPaymentHappyPathState(invoiceId: string): Promise<CustomerPaymentHappyPathState | null> {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return (await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: {
        id: true,
        status: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, status: true, invoiceId: true },
        },
      },
    })) as CustomerPaymentHappyPathState | null;
  } finally {
    await prisma.$disconnect();
  }
}

export function recordCustomerPaymentHappyPathPaymentId(paymentId: string) {
  setupState.createdPaymentIds.push(paymentId);
}

export async function expectNoUnsafePublicText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'branchId',
    'publicPaymentTokenHash',
    'tokenHash',
    'slipObjectKey',
    'raw path',
    'storage path',
    'internal notes',
    'internal problem summary',
    'private technician notes',
    'cookie',
    'session',
    'staff controls',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `public page must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'public page must not render branch id value').toBeFalsy();
}
