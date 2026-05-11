// RTE: Verifies internal payment notification outbox events for payment lifecycle actions.
// Boundary: Internal event proof only; does not send LINE, call providers, add workers, expose public event APIs, or auto-verify payments.
import { expect, request as playwrightRequest, test, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from './helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './helpers/safety-gate';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from './helpers/self-contained-fixtures';

test.describe.configure({ mode: 'serial' });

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
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

type UserRole = 'OWNER' | 'ACCOUNTANT';
type InvoiceStatus = 'ISSUED' | 'PAID';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
type PaymentMethod = 'PROMPTPAY' | 'TRANSFER';
type NotificationEventType =
  | 'PAYMENT_SLIP_SUBMITTED'
  | 'PAYMENT_VERIFIED'
  | 'PAYMENT_REJECTED'
  | 'PAYMENT_LINK_CREATED'
  | 'PAYMENT_LINK_REVOKED';
type NotificationEventStatus = 'PENDING' | 'PROCESSED' | 'CANCELLED' | 'FAILED';

type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

type PaymentFixture = InvoiceFixture & {
  paymentId: string;
};

type NotificationEventRecord = {
  id: string;
  branchId: string;
  type: NotificationEventType;
  entityType: string;
  entityId: string;
  status: NotificationEventStatus;
  dedupeKey: string | null;
  payloadJson: unknown;
  createdByUserId: string | null;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  branchBAccountantCredentials: LoginCredentials | null;
  linkInvoice: InvoiceFixture | null;
  publicUploadInvoice: InvoiceFixture | null;
  staffSubmitInvoice: InvoiceFixture | null;
  verifyPayment: PaymentFixture | null;
  rejectPayment: PaymentFixture | null;
  branchBInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};

type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  user: {
    create(args: {
      data: {
        branchId: string;
        fullName: string;
        email: string;
        passwordHash: string;
        passwordResetRequired: boolean;
        passwordChangedAt: null;
        passwordResetRequiredAt: null;
        passwordResetExpiresAt: null;
        role: UserRole;
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  customer: {
    create(args: { data: { branchId: string; fullName: string; phone: string; notes: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        serviceType: string;
        scheduledStart: Date;
        problemSummary: string;
        technicianNotes: string;
        internalCost: number;
        customerPrice: number;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  invoice: {
    create(args: {
      data: {
        jobId: string;
        invoiceNumber: string;
        status: InvoiceStatus;
        subtotal: number;
        taxAmount: number;
        total: number;
        issuedAt: Date;
        dueAt: Date;
      };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
    findUnique(args: {
      where: { id: string };
      select: {
        status: true;
        payments: {
          orderBy: { createdAt: 'desc' };
          take: 1;
          select: { id: true; status: true; invoiceId: true };
        };
      };
    }): Promise<{ status: InvoiceStatus; payments: Array<{ id: string; status: PaymentStatus; invoiceId: string }> } | null>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    create(args: {
      data: {
        invoiceId: string;
        method: PaymentMethod;
        status: PaymentStatus;
        amount: number;
        reference: string;
        slipObjectKey: string;
        submittedAt: Date;
        paidAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  paymentIntent: {
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  notificationEvent: {
    findMany(args: {
      where: Partial<{
        branchId: string;
        type: NotificationEventType;
        entityType: string;
        entityId: string;
        status: NotificationEventStatus;
      }>;
      orderBy: { createdAt: 'desc' };
      select: {
        id: true;
        branchId: true;
        type: true;
        entityType: true;
        entityId: true;
        status: true;
        dedupeKey: true;
        payloadJson: true;
        createdByUserId: true;
      };
    }): Promise<NotificationEventRecord[]>;
    deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

type PublicPaymentLinkResponse = {
  token: string;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  ownerCredentials: null,
  branchBAccountantCredentials: null,
  linkInvoice: null,
  publicUploadInvoice: null,
  staffSubmitInvoice: null,
  verifyPayment: null,
  rejectPayment: null,
  branchBInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[payment-notification-outbox] skipped: ${reason}`);
}

async function assertFixtureSafetyGate() {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return 'api-unreachable';
  }

  return null;
}

function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-notification-outbox-${suffix}@example.com`,
    password: `PaymentNotificationOutbox-${role}-${suffix}-Aa1!`,
  };
}

function getFixturesOrSkip() {
  if (setupState.blocker) {
    test.skip(true, `[payment-notification-outbox] skipped: ${setupState.blocker}`);
  }

  if (
    !setupState.ownerCredentials ||
    !setupState.branchBAccountantCredentials ||
    !setupState.linkInvoice ||
    !setupState.publicUploadInvoice ||
    !setupState.staffSubmitInvoice ||
    !setupState.verifyPayment ||
    !setupState.rejectPayment ||
    !setupState.branchBInvoice
  ) {
    test.skip(true, '[payment-notification-outbox] skipped: fixture setup unavailable');
  }

  return {
    ownerCredentials: setupState.ownerCredentials!,
    branchBAccountantCredentials: setupState.branchBAccountantCredentials!,
    linkInvoice: setupState.linkInvoice!,
    publicUploadInvoice: setupState.publicUploadInvoice!,
    staffSubmitInvoice: setupState.staffSubmitInvoice!,
    verifyPayment: setupState.verifyPayment!,
    rejectPayment: setupState.rejectPayment!,
    branchBInvoice: setupState.branchBInvoice!,
  };
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Payment Notification Outbox`,
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role,
      isActive: true,
    },
    select: { id: true },
  });
  setupState.createdUserIds.push(user.id);
}

async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Payment Notification Outbox Customer ${label}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `private notification outbox notes ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Payment Notification Outbox Site ${label}`,
      addressLine1: `Notification outbox address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning notification outbox ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: `internal notification outbox problem ${suffix}`,
      technicianNotes: `private notification outbox technician notes ${suffix}`,
      internalCost: 500,
      customerPrice: 1070,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-NOTIFY-OUTBOX-${label}-${suffix}`.slice(0, 64),
      status: 'ISSUED',
      subtotal: 1000,
      taxAmount: 70,
      total: 1070,
      issuedAt: new Date(),
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    select: { id: true, invoiceNumber: true },
  });
  setupState.createdInvoiceIds.push(invoice.id);

  return {
    branchId,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
  };
}

async function createPendingPaymentFixture(prisma: PrismaClientLike, invoice: InvoiceFixture, label: string) {
  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.invoiceId,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: 1070,
      reference: `e2e-notification-outbox-${label}`,
      slipObjectKey: `payment-slips/e2e-notification-outbox-${label}.png`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });

  return {
    ...invoice,
    paymentId: payment.id,
  };
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `payment-notification-outbox-a-${suffix}`;
  const branchBId = `payment-notification-outbox-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner', suffix);
  const branchBAccountantCredentials = buildCredentials('accountant-b', suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Payment Notification Outbox A ${suffix}` },
        select: { id: true },
      });
      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Payment Notification Outbox B ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      await createUserFixture(transaction, branchA.id, 'OWNER', ownerCredentials);
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBAccountantCredentials);

      setupState.linkInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'LINK');
      setupState.publicUploadInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'PUBLIC');
      setupState.staffSubmitInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'STAFF');

      const verifyInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'VERIFY');
      setupState.verifyPayment = await createPendingPaymentFixture(transaction, verifyInvoice, 'verify');

      const rejectInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'REJECT');
      setupState.rejectPayment = await createPendingPaymentFixture(transaction, rejectInvoice, 'reject');

      setupState.branchBInvoice = await createInvoiceFixture(transaction, branchB.id, suffix, 'BRANCH-B');
      setupState.ownerCredentials = ownerCredentials;
      setupState.branchBAccountantCredentials = branchBAccountantCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function cleanupFixtures() {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: setupState.createdBranchIds } } });
    await prisma.paymentIntent.deleteMany({ where: { invoiceId: { in: setupState.createdInvoiceIds } } });
    await prisma.payment.deleteMany({ where: { invoiceId: { in: setupState.createdInvoiceIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: setupState.createdInvoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: setupState.createdJobIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: setupState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: setupState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });
    setupState.cleanup = 'completed';
  } catch {
    setupState.cleanup = 'incomplete';
    await prisma.user.updateMany({ where: { id: { in: setupState.createdUserIds } }, data: { isActive: false } }).catch(() => undefined);
  } finally {
    await prisma.$disconnect();
  }
}

async function findEvents(where: Partial<{ branchId: string; type: NotificationEventType; entityType: string; entityId: string; status: NotificationEventStatus }>) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.notificationEvent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        branchId: true,
        type: true,
        entityType: true,
        entityId: true,
        status: true,
        dedupeKey: true,
        payloadJson: true,
        createdByUserId: true,
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function getInvoiceState(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: {
        status: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, status: true, invoiceId: true },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

function expectSanitizedEvent(event: NotificationEventRecord) {
  expect(event.status).toBe('PENDING');

  const serializedPayload = JSON.stringify(event.payloadJson);
  const forbiddenMarkers = [
    'cookie',
    'DATABASE_URL',
    'objectKey',
    'payment-slips',
    'publicPaymentTokenHash',
    'rawPath',
    'session',
    'slipObjectKey',
    'storageKey',
    'storagePath',
    'token',
    'tokenHash',
    'publicUrl',
    'publicPath',
    '/pay/',
  ];

  for (const marker of forbiddenMarkers) {
    expect(serializedPayload.includes(marker), `notification event payload must not contain ${marker}`).toBeFalsy();
  }
}

async function generatePaymentLink(request: APIRequestContext, invoiceId: string) {
  const response = await request.post(`${getApiURL()}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  return (await response.json()) as PublicPaymentLinkResponse;
}

test.beforeAll(async () => {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures();
});

test.afterAll(async () => {
  if (!setupState.blocker) {
    await cleanupFixtures();
  }
});

test('staff payment link lifecycle creates internal outbox events without tokenized payloads', async ({ request }) => {
  const { ownerCredentials, linkInvoice } = getFixturesOrSkip();

  await authenticateApiRequest(request, ownerCredentials);
  await generatePaymentLink(request, linkInvoice.invoiceId);

  const createdEvents = await findEvents({
    branchId: linkInvoice.branchId,
    type: 'PAYMENT_LINK_CREATED',
    entityType: 'INVOICE',
    entityId: linkInvoice.invoiceId,
  });
  expect(createdEvents).toHaveLength(1);
  expect(createdEvents[0].branchId).toBe(linkInvoice.branchId);
  expect(createdEvents[0].dedupeKey).toBeNull();
  expectSanitizedEvent(createdEvents[0]);

  const revokeResponse = await request.patch(`${getApiURL()}/invoices/${linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);

  const revokedEvents = await findEvents({
    branchId: linkInvoice.branchId,
    type: 'PAYMENT_LINK_REVOKED',
    entityType: 'INVOICE',
    entityId: linkInvoice.invoiceId,
  });
  expect(revokedEvents).toHaveLength(1);
  expect(revokedEvents[0].branchId).toBe(linkInvoice.branchId);
  expect(revokedEvents[0].dedupeKey).toBeNull();
  expectSanitizedEvent(revokedEvents[0]);
});

test('public slip upload creates PAYMENT_SLIP_SUBMITTED while payment remains pending verification', async ({ request }) => {
  const { ownerCredentials, publicUploadInvoice } = getFixturesOrSkip();

  await authenticateApiRequest(request, ownerCredentials);
  const paymentLink = await generatePaymentLink(request, publicUploadInvoice.invoiceId);

  const publicUploadResponse = await request.post(`${getApiURL()}/public/invoices/${paymentLink.token}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      paidAt: new Date().toISOString(),
      slip: {
        name: 'payment-notification-outbox.png',
        mimeType: 'image/png',
        buffer: ONE_PIXEL_PNG,
      },
    },
  });
  expect(publicUploadResponse.status()).toBe(201);

  const invoiceState = await getInvoiceState(publicUploadInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
  expect(invoiceState?.payments[0]?.status).toBe('PENDING_VERIFICATION');
  const paymentId = invoiceState?.payments[0]?.id;
  expect(paymentId).toBeTruthy();
  if (!paymentId) {
    throw new Error('payment id unavailable after public upload');
  }

  const submittedEvents = await findEvents({
    branchId: publicUploadInvoice.branchId,
    type: 'PAYMENT_SLIP_SUBMITTED',
    entityType: 'PAYMENT',
    entityId: paymentId,
  });
  expect(submittedEvents).toHaveLength(1);
  expect(submittedEvents[0].dedupeKey).toBe(`payment:${paymentId}:submitted`);
  expect(submittedEvents[0].createdByUserId).toBeNull();
  expectSanitizedEvent(submittedEvents[0]);
});

test('staff manual slip submission creates sanitized PAYMENT_SLIP_SUBMITTED event', async ({ request }) => {
  const { ownerCredentials, staffSubmitInvoice } = getFixturesOrSkip();

  const identity = await authenticateApiRequest(request, ownerCredentials);
  const response = await request.post(`${getApiURL()}/invoices/${staffSubmitInvoice.invoiceId}/payment-slips`, {
    data: {
      amount: 1070,
      method: 'PROMPTPAY',
      slipObjectKey: 'payment-slips/e2e-staff-manual-outbox.png',
      paidAt: new Date().toISOString(),
    },
  });
  expect(response.status()).toBe(201);

  const invoiceState = await getInvoiceState(staffSubmitInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
  expect(invoiceState?.payments[0]?.status).toBe('PENDING_VERIFICATION');
  const paymentId = invoiceState?.payments[0]?.id;
  expect(paymentId).toBeTruthy();
  if (!paymentId) {
    throw new Error('payment id unavailable after staff submit');
  }

  const submittedEvents = await findEvents({
    branchId: staffSubmitInvoice.branchId,
    type: 'PAYMENT_SLIP_SUBMITTED',
    entityType: 'PAYMENT',
    entityId: paymentId,
  });
  expect(submittedEvents).toHaveLength(1);
  expect(submittedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(submittedEvents[0]);
});

test('staff verify creates PAYMENT_VERIFIED and marks invoice paid only through verify path', async ({ request }) => {
  const { ownerCredentials, verifyPayment } = getFixturesOrSkip();

  const identity = await authenticateApiRequest(request, ownerCredentials);
  const beforeVerify = await getInvoiceState(verifyPayment.invoiceId);
  expect(beforeVerify?.status).toBe('ISSUED');
  expect(beforeVerify?.payments[0]?.status).toBe('PENDING_VERIFICATION');

  const verifyResponse = await request.patch(`${getApiURL()}/invoices/${verifyPayment.invoiceId}/payments/${verifyPayment.paymentId}/verify`);
  expect(verifyResponse.status()).toBe(200);

  const afterVerify = await getInvoiceState(verifyPayment.invoiceId);
  expect(afterVerify?.status).toBe('PAID');
  expect(afterVerify?.payments[0]?.status).toBe('VERIFIED');

  const verifiedEvents = await findEvents({
    branchId: verifyPayment.branchId,
    type: 'PAYMENT_VERIFIED',
    entityType: 'PAYMENT',
    entityId: verifyPayment.paymentId,
  });
  expect(verifiedEvents).toHaveLength(1);
  expect(verifiedEvents[0].dedupeKey).toBe(`payment:${verifyPayment.paymentId}:verified`);
  expect(verifiedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(verifiedEvents[0]);
});

test('staff reject creates PAYMENT_REJECTED and leaves invoice unpaid', async ({ request }) => {
  const { ownerCredentials, rejectPayment } = getFixturesOrSkip();

  const identity = await authenticateApiRequest(request, ownerCredentials);
  const rejectResponse = await request.patch(`${getApiURL()}/invoices/${rejectPayment.invoiceId}/payments/${rejectPayment.paymentId}/reject`, {
    data: { rejectionReason: 'E2E notification outbox rejection proof' },
  });
  expect(rejectResponse.status()).toBe(200);

  const afterReject = await getInvoiceState(rejectPayment.invoiceId);
  expect(afterReject?.status).toBe('ISSUED');
  expect(afterReject?.payments[0]?.status).toBe('REJECTED');

  const rejectedEvents = await findEvents({
    branchId: rejectPayment.branchId,
    type: 'PAYMENT_REJECTED',
    entityType: 'PAYMENT',
    entityId: rejectPayment.paymentId,
  });
  expect(rejectedEvents).toHaveLength(1);
  expect(rejectedEvents[0].dedupeKey).toBe(`payment:${rejectPayment.paymentId}:rejected`);
  expect(rejectedEvents[0].createdByUserId).toBe(identity.id);
  expectSanitizedEvent(rejectedEvents[0]);
});

test('events stay branch-scoped and no public notification event endpoint exists', async () => {
  const { publicUploadInvoice, branchBInvoice } = getFixturesOrSkip();

  const branchAEvents = await findEvents({ branchId: publicUploadInvoice.branchId, status: 'PENDING' });
  expect(branchAEvents.length).toBeGreaterThan(0);
  for (const event of branchAEvents) {
    expect(event.branchId).toBe(publicUploadInvoice.branchId);
    expectSanitizedEvent(event);
  }

  const branchBEvents = await findEvents({ branchId: branchBInvoice.branchId, status: 'PENDING' });
  expect(branchBEvents).toHaveLength(0);

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicRoutes = ['/notification-events', '/notifications/events', '/public/notification-events'];
    for (const route of publicRoutes) {
      const response = await publicContext.get(`${getApiURL()}${route}`);
      expect([401, 404]).toContain(response.status());
    }
  } finally {
    await publicContext.dispose();
  }
});
