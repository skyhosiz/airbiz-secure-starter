// RTE: Self-contained fixtures for staff-only pending payment review queue E2E coverage.
// Boundary: test fixture plumbing only; does not alter app auth, API, storage, or payment behavior.
import { expect, test, type Page } from '@playwright/test';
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

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/helpers/payment-e2e-fixture-factory.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/helpers/pending-payment-review-queue-fixtures.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
]);

type InvoiceStatus = 'ISSUED' | 'PAID';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export type PendingPaymentReviewInvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentId: string;
};

type SetupState = PaymentFixtureIds & {
  blocker: string | null;
  cleanup: string;
  createdPaymentIntentIds: string[];
  ownerCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  branchBAccountantCredentials: LoginCredentials | null;
  branchAInvoice: PendingPaymentReviewInvoiceFixture | null;
  branchBInvoice: PendingPaymentReviewInvoiceFixture | null;
  duplicateInvoice: PendingPaymentReviewInvoiceFixture | null;
  amountMismatchInvoice: PendingPaymentReviewInvoiceFixture | null;
  expiredIntentInvoice: PendingPaymentReviewInvoiceFixture | null;
};

type PrismaClientLike = PaymentFixturePrismaClientLike & {
  paymentIntent: NonNullable<PaymentFixturePrismaClientLike['paymentIntent']>;
  notificationEvent: NonNullable<PaymentFixturePrismaClientLike['notificationEvent']>;
  invoice: PaymentFixturePrismaClientLike['invoice'] & {
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: InvoiceStatus } | null>;
  };
  payment: PaymentFixturePrismaClientLike['payment'] & {
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: PaymentStatus } | null>;
  };
};

type CreatePendingInvoiceOptions = {
  paymentAmount?: number;
  duplicatePendingPaymentCount?: number;
  createPaymentIntent?: boolean;
  paymentIntentStatus?: PaymentIntentStatus;
  paymentIntentExpiresAt?: Date;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  technicianCredentials: null,
  branchBAccountantCredentials: null,
  branchAInvoice: null,
  branchBInvoice: null,
  duplicateInvoice: null,
  amountMismatchInvoice: null,
  expiredIntentInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
  createdPaymentIntentIds: [],
};

function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-pending-review-${suffix}@example.com`,
    password: `PendingReview-${role}-${suffix}-Aa1!`,
  };
}

async function assertFixtureSafetyGate() {
  return assertPaymentFixtureSafetyGate(ALLOWED_DIRTY_PATHS, {
    apiUnreachableBlocker: 'api-unreachable',
    webUnreachableBlocker: 'web-unreachable',
  });
}

function setSetupBlocker(blocker: string) {
  setupState.blocker = blocker;
}

function buildFixtureResult() {
  return {
    ownerCredentials: setupState.ownerCredentials!,
    technicianCredentials: setupState.technicianCredentials!,
    branchBAccountantCredentials: setupState.branchBAccountantCredentials!,
    branchAInvoice: setupState.branchAInvoice!,
    branchBInvoice: setupState.branchBInvoice!,
    duplicateInvoice: setupState.duplicateInvoice!,
    amountMismatchInvoice: setupState.amountMismatchInvoice!,
    expiredIntentInvoice: setupState.expiredIntentInvoice!,
  };
}

async function createPendingInvoiceFixture(
  prisma: PrismaClientLike,
  branchId: string,
  suffix: string,
  label: string,
  options: CreatePendingInvoiceOptions = {},
) {
  const paymentAmount = options.paymentAmount ?? 1070;
  const duplicatePendingPaymentCount = options.duplicatePendingPaymentCount ?? 0;
  const paymentIntentStatus = options.paymentIntentStatus ?? 'ACTIVE';
  const paymentIntentExpiresAt = options.paymentIntentExpiresAt ?? futureDate(30 * 24 * 60 * 60 * 1000);

  const invoice = await createInvoiceWorkOrderFixture(prisma, setupState, branchId, {
    customerFullName: `Pending Review Customer ${label}`,
    customerNotes: `private pending review notes ${suffix}`,
    serviceLocationLabel: `Pending Review Site ${label}`,
    serviceLocationAddressLine1: `Pending review address ${suffix}`,
    serviceType: `Aircon cleaning pending review ${label}`,
    scheduledStart: futureDate(24 * 60 * 60 * 1000),
    problemSummary: `internal problem summary ${suffix}`,
    technicianNotes: `private technician notes ${suffix}`,
    internalCost: 500,
    customerPrice: 1070,
    invoiceNumber: `INV-PENDING-REVIEW-${label}-${suffix}`.slice(0, 64),
    invoiceStatus: 'ISSUED',
    subtotal: 1000,
    taxAmount: 70,
    total: 1070,
    issuedAt: new Date(),
    dueAt: futureDate(7 * 24 * 60 * 60 * 1000),
  });

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.invoiceId,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: paymentAmount,
      reference: `e2e-pending-review-payment-${label}`,
      slipObjectKey: `payment-slips/e2e-pending-review-${label}.png`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });
  setupState.createdPaymentIds.push(payment.id);

  for (let index = 0; index < duplicatePendingPaymentCount; index += 1) {
    const duplicatePayment = await prisma.payment.create({
      data: {
        invoiceId: invoice.invoiceId,
        method: 'PROMPTPAY',
        status: 'PENDING_VERIFICATION',
        amount: paymentAmount,
        reference: `e2e-pending-review-payment-${label}-duplicate-${index + 1}`,
        submittedAt: new Date(),
        paidAt: new Date(),
      },
      select: { id: true },
    });
    setupState.createdPaymentIds.push(duplicatePayment.id);
  }

  if (options.createPaymentIntent !== false) {
    const paymentIntent = await prisma.paymentIntent.create({
      data: {
        branchId,
        invoiceId: invoice.invoiceId,
        expectedAmount: 1070,
        currency: 'THB',
        status: paymentIntentStatus,
        reference: `PI-${suffix}-${label}`,
        expiresAt: paymentIntentExpiresAt,
      },
      select: { id: true },
    });
    setupState.createdPaymentIntentIds.push(paymentIntent.id);
  }

  return {
    branchId,
    invoiceId: invoice.invoiceId,
    invoiceNumber: invoice.invoiceNumber,
    paymentId: payment.id,
  };
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `pending-review-a-${suffix}`;
  const branchBId = `pending-review-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner', suffix);
  const technicianCredentials = buildCredentials('technician', suffix);
  const branchBAccountantCredentials = buildCredentials('accountant-b', suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Pending Review A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Pending Review B ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      await createPaymentFixtureUser(transaction, setupState, branchA.id, 'OWNER', ownerCredentials, 'E2E OWNER Pending Review');
      await createPaymentFixtureUser(transaction, setupState, branchA.id, 'TECHNICIAN', technicianCredentials, 'E2E TECHNICIAN Pending Review');
      await createPaymentFixtureUser(transaction, setupState, branchB.id, 'ACCOUNTANT', branchBAccountantCredentials, 'E2E ACCOUNTANT Pending Review');

      const fixtureTransaction = transaction as PrismaClientLike;
      setupState.branchAInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'A');
      setupState.duplicateInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'DUPLICATE', {
        duplicatePendingPaymentCount: 1,
      });
      setupState.amountMismatchInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'MISMATCH', {
        paymentAmount: 900,
      });
      setupState.expiredIntentInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchA.id, suffix, 'EXPIRED', {
        paymentIntentStatus: 'EXPIRED',
        paymentIntentExpiresAt: new Date(Date.now() - 60 * 1000),
      });
      setupState.branchBInvoice = await createPendingInvoiceFixture(fixtureTransaction, branchB.id, suffix, 'B');
      setupState.ownerCredentials = ownerCredentials;
      setupState.technicianCredentials = technicianCredentials;
      setupState.branchBAccountantCredentials = branchBAccountantCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function cleanupFixtures() {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await deleteCreatedPaymentFixtureRows(prisma, setupState, {
      deleteNotificationEvents: true,
      deletePaymentIntents: true,
    });
    setupState.cleanup = 'completed';
  } catch {
    setupState.cleanup = 'incomplete';
    await prisma.user.updateMany({ where: { id: { in: setupState.createdUserIds } }, data: { isActive: false } }).catch(() => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupPendingPaymentReviewQueueFixtures() {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
}

export async function cleanupPendingPaymentReviewQueueFixtures() {
  if (!setupState.blocker) {
    await cleanupFixtures();
  }
}

export function getPendingPaymentReviewQueueFixturesOrSkip() {
  if (setupState.blocker) {
    test.skip(true, `[pending-payment-review-queue] skipped: ${setupState.blocker}`);
  }

  if (
    !setupState.ownerCredentials ||
    !setupState.technicianCredentials ||
    !setupState.branchBAccountantCredentials ||
    !setupState.branchAInvoice ||
    !setupState.branchBInvoice ||
    !setupState.duplicateInvoice ||
    !setupState.amountMismatchInvoice ||
    !setupState.expiredIntentInvoice
  ) {
    test.skip(true, '[pending-payment-review-queue] skipped: fixture setup unavailable');
  }

  return buildFixtureResult();
}

export async function getInvoiceAndPaymentState(invoiceId: string, paymentId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, select: { status: true } });
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, select: { status: true } });
    return { invoice, payment } as {
      invoice: { status: InvoiceStatus } | null;
      payment: { status: PaymentStatus } | null;
    };
  } finally {
    await prisma.$disconnect();
  }
}

export function expectNoUnsafeQueueText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'slipObjectKey',
    'payment-slips',
    'raw path',
    'storage path',
    'tokenHash',
    'publicPaymentTokenHash',
    'intent id',
    'paymentIntentId',
    'branchId',
    'internal problem summary',
    'private technician notes',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `pending payment review queue must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'pending payment review queue must not render branch id value').toBeFalsy();
}

export function getPendingReviewRow(page: Page, invoiceNumber: string) {
  return page.getByTestId('pending-payment-review-row').filter({ hasText: invoiceNumber });
}
