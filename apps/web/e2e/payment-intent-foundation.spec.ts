// RTE: Verifies PaymentIntent foundation lifecycle through existing staff payment-link routes.
// Boundary: API/schema proof only; does not add bank gateways, webhooks, QR, OCR, auto-paid, matching, exception queues, or public slip viewing.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { expect, request as playwrightRequest, test, type APIRequestContext } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { authenticateApiRequest, getApiURL } from './helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './helpers/safety-gate';

test.describe.configure({ mode: 'serial' });

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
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
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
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

type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT';
type InvoiceStatus = 'ISSUED' | 'PAID';
type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

type LoginCredentials = {
  email: string;
  password: string;
};

type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

type PaymentIntentRecord = {
  id: string;
  branchId: string;
  invoiceId: string;
  expectedAmount: { toString(): string };
  currency: string;
  status: PaymentIntentStatus;
  reference: string;
  expiresAt: Date;
  createdByUserId: string | null;
  cancelledAt: Date | null;
  cancelledByUserId: string | null;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchA: { id: string; linkInvoice: InvoiceFixture; uploadInvoice: InvoiceFixture; expiryInvoice: InvoiceFixture } | null;
  branchB: { id: string; linkInvoice: InvoiceFixture } | null;
  credentials: Partial<Record<UserRole | 'BRANCH_B_ACCOUNTANT', LoginCredentials>>;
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
        role: UserRole | 'ACCOUNTANT';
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
    findUnique(args: { where: { id: string }; select: { status: true; payments: { orderBy: { createdAt: 'desc' }; take: 1; select: { id: true; status: true } } } }): Promise<{
      status: InvoiceStatus;
      payments: Array<{ id: string; status: PaymentStatus }>;
    } | null>;
    update(args: {
      where: { id: string };
      data: { publicPaymentTokenExpiresAt?: Date };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  paymentIntent: {
    findMany(args: {
      where: { invoiceId?: string; branchId?: string; status?: PaymentIntentStatus };
      orderBy?: { createdAt: 'desc' };
    }): Promise<PaymentIntentRecord[]>;
    updateMany(args: {
      where: { invoiceId: string; status: PaymentIntentStatus };
      data: { expiresAt?: Date };
    }): Promise<unknown>;
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown>;
  };
  notificationEvent: {
    deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

type PublicPaymentLinkResponse = {
  token: string;
  publicPath: string;
  expiresAt: string;
};

type PublicPaymentLinkMetadata = {
  token?: string;
  publicPaymentTokenHash?: string;
  paymentIntent: {
    status: PaymentIntentStatus;
    reference: string;
    expectedAmount: string;
    currency: string;
    expiresAt: string;
    id?: string;
    branchId?: string;
  } | null;
};

type PublicInvoiceResponse = {
  invoiceNumber: string;
  paymentStatus: 'AWAITING_PAYMENT' | 'PENDING_VERIFICATION' | 'PAID' | 'CLOSED';
  paymentIntent: {
    reference: string;
    expectedAmount: string;
    currency: string;
    expiresAt: string;
    id?: string;
    branchId?: string;
  } | null;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchA: null,
  branchB: null,
  credentials: {},
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function recordBlocker(reason: string) {
  setupState.blocker = setupState.blocker ?? reason;
  console.warn(`[payment-intent-foundation] skipped: ${reason}`);
}

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
}

async function hashPassword(password: string) {
  const passwordHash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  if (!passwordHash.startsWith('$argon2id$')) {
    throw new Error('password hash unavailable');
  }

  return passwordHash;
}

function uniqueSuffix() {
  return `${Date.now()}-${randomBytes(6).toString('hex')}`;
}

function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-payment-intent-${suffix}@example.com`,
    password: `PaymentIntent-${role}-${suffix}-Aa1!`,
  };
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole | 'ACCOUNTANT', credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Payment Intent`,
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
      fullName: `Payment Intent Customer ${label}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `Payment intent private note ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Payment intent location ${label}`,
      addressLine1: '123 Intent Road',
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning payment intent ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: 'Payment intent foundation fixture',
      technicianNotes: 'Do not expose internal notes',
      internalCost: 500,
      customerPrice: 1070,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-PAYINT-${suffix}-${label}`.toUpperCase(),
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

  return { branchId, invoiceId: invoice.id, invoiceNumber: invoice.invoiceNumber };
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `payment-intent-a-${suffix}`;
  const branchBId = `payment-intent-b-${suffix}`;
  const prisma = createPrismaClient();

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

async function cleanupFixtures() {
  const prisma = createPrismaClient();

  try {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: [...setupState.createdUserIds, ...setupState.createdInvoiceIds] } },
        ],
      },
    });
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: setupState.createdBranchIds } } });
    await prisma.payment.deleteMany({ where: { invoiceId: { in: setupState.createdInvoiceIds } } });
    await prisma.paymentIntent.deleteMany({ where: { invoiceId: { in: setupState.createdInvoiceIds } } });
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

function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'payment intent fixture setup blocked');
  expect(setupState.branchA, 'Branch A fixture should be created').toBeTruthy();
  expect(setupState.branchB, 'Branch B fixture should be created').toBeTruthy();

  return {
    branchA: setupState.branchA!,
    branchB: setupState.branchB!,
    credentials: setupState.credentials,
  };
}

function getCredentials(credentials: SetupState['credentials'], role: UserRole | 'BRANCH_B_ACCOUNTANT') {
  const selected = credentials[role];
  expect(selected, `${role} credentials should be created`).toBeTruthy();
  return selected as LoginCredentials;
}

async function getPaymentIntents(invoiceId: string) {
  const prisma = createPrismaClient();

  try {
    return await prisma.paymentIntent.findMany({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function getInvoiceState(invoiceId: string) {
  const prisma = createPrismaClient();

  try {
    return await prisma.invoice.findUnique({
      where: { id: invoiceId },
      select: {
        status: true,
        payments: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: { id: true, status: true },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function expireActivePaymentIntentWindow(invoiceId: string) {
  const prisma = createPrismaClient();

  try {
    await prisma.paymentIntent.updateMany({
      where: { invoiceId, status: 'ACTIVE' },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function expirePublicPaymentToken(invoiceId: string) {
  const prisma = createPrismaClient();

  try {
    await prisma.invoice.update({
      where: { id: invoiceId },
      data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60_000) },
      select: { id: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function generatePaymentLink(request: APIRequestContext, apiURL: string, invoiceId: string) {
  const response = await request.post(`${apiURL}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  const body = (await response.json()) as PublicPaymentLinkResponse;
  expect(body.token).toBeTruthy();
  expect(body.publicPath).toBe(`/pay/${body.token}`);
  return body;
}

function expectNoUnsafePaymentIntentFields(value: unknown) {
  const serialized = JSON.stringify(value);

  for (const forbidden of ['branchId', 'paymentIntentId', 'publicPaymentTokenHash', 'createdByUserId', 'cancelledByUserId']) {
    expect(serialized.includes(forbidden), `response must not expose ${forbidden}`).toBeFalsy();
  }
}

test.beforeAll(async () => {
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(getRepoRoot()), ALLOWED_DIRTY_PATHS);

  if (disallowedPaths.length > 0) {
    recordBlocker(`git-status-blocked:${disallowedPaths.join(',')}`);
    return;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    recordBlocker(databaseBlocker);
    return;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    recordBlocker('api-health-unreachable');
    return;
  }

  try {
    await createFixtures();
  } catch {
    recordBlocker('fixture-setup-failed');
  }
});

test.afterAll(async () => {
  if (!setupState.blocker) {
    await cleanupFixtures();
  }
});

test('authorized staff generate payment links and create or refresh active PaymentIntent records', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT'] as const) {
    await authenticateApiRequest(request, getCredentials(credentials, role));
    const generated = await generatePaymentLink(request, apiURL, branchA.linkInvoice.invoiceId);

    const intents = await getPaymentIntents(branchA.linkInvoice.invoiceId);
    const activeIntents = intents.filter((intent) => intent.status === 'ACTIVE');
    expect(activeIntents).toHaveLength(1);
    expect(activeIntents[0].branchId).toBe(branchA.id);
    expect(activeIntents[0].invoiceId).toBe(branchA.linkInvoice.invoiceId);
    expect(activeIntents[0].expectedAmount.toString()).toBe('1070');
    expect(activeIntents[0].currency).toBe('THB');
    expect(activeIntents[0].reference).toMatch(/^PI-[0-9a-f-]{36}$/);
    expect(activeIntents[0].expiresAt.toISOString()).toBe(generated.expiresAt);

    const invoiceState = await getInvoiceState(branchA.linkInvoice.invoiceId);
    expect(invoiceState?.status).toBe('ISSUED');

    const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
    expect(metadataResponse.status()).toBe(200);
    const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
    expect(metadata.token).toBeUndefined();
    expect(metadata.publicPaymentTokenHash).toBeUndefined();
    expect(metadata.paymentIntent?.status).toBe('ACTIVE');
    expect(metadata.paymentIntent?.reference).toBe(activeIntents[0].reference);
    expect(metadata.paymentIntent?.expectedAmount).toBe('1070');
    expect(metadata.paymentIntent?.currency).toBe('THB');
    expect(metadata.paymentIntent?.id).toBeUndefined();
    expect(metadata.paymentIntent?.branchId).toBeUndefined();
    expectNoUnsafePaymentIntentFields(metadata);
    expect(JSON.stringify(metadata).includes(generated.token)).toBeFalsy();
  }
});

test('staff metadata lazily expires stale PaymentIntent and regenerate creates a fresh active intent', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const firstGenerated = await generatePaymentLink(request, apiURL, branchA.expiryInvoice.invoiceId);
  const [initialIntent] = (await getPaymentIntents(branchA.expiryInvoice.invoiceId)).filter((intent) => intent.status === 'ACTIVE');
  expect(initialIntent).toBeTruthy();
  const initialReference = initialIntent!.reference;

  await expireActivePaymentIntentWindow(branchA.expiryInvoice.invoiceId);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.expiryInvoice.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(200);
  const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadata.token).toBeUndefined();
  expect(metadata.publicPaymentTokenHash).toBeUndefined();
  expect(metadata.paymentIntent?.status).toBe('EXPIRED');
  expect(metadata.paymentIntent?.reference).toBe(initialReference);
  expect(metadata.paymentIntent?.id).toBeUndefined();
  expect(metadata.paymentIntent?.branchId).toBeUndefined();
  expectNoUnsafePaymentIntentFields(metadata);
  expect(JSON.stringify(metadata).includes(firstGenerated.token)).toBeFalsy();

  const expiredIntents = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const persistedExpiredIntent = expiredIntents.find((intent) => intent.reference === initialReference);
  expect(persistedExpiredIntent?.status).toBe('EXPIRED');
  expect(persistedExpiredIntent?.cancelledAt).toBeNull();
  expect(persistedExpiredIntent?.cancelledByUserId).toBeNull();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicReadResponse = await publicContext.get(`${apiURL}/public/invoices/${firstGenerated.token}`);
    expect(publicReadResponse.status()).toBe(200);
    const publicInvoice = (await publicReadResponse.json()) as PublicInvoiceResponse;
    expect(publicInvoice.paymentIntent).toBeNull();
    expectNoUnsafePaymentIntentFields(publicInvoice);
  } finally {
    await publicContext.dispose();
  }

  const revokeExpiredResponse = await request.patch(`${apiURL}/invoices/${branchA.expiryInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeExpiredResponse.status()).toBe(200);
  const afterExpiredRevoke = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const stillExpiredIntent = afterExpiredRevoke.find((intent) => intent.reference === initialReference);
  expect(stillExpiredIntent?.status).toBe('EXPIRED');
  expect(stillExpiredIntent?.cancelledAt).toBeNull();

  const secondGenerated = await generatePaymentLink(request, apiURL, branchA.expiryInvoice.invoiceId);
  const afterRegenerate = await getPaymentIntents(branchA.expiryInvoice.invoiceId);
  const activeAfterRegenerate = afterRegenerate.filter((intent) => intent.status === 'ACTIVE');
  expect(activeAfterRegenerate).toHaveLength(1);
  const regeneratedIntent = activeAfterRegenerate[0]!;
  expect(regeneratedIntent.reference).not.toBe(initialReference);
  expect(regeneratedIntent.expiresAt.toISOString()).toBe(secondGenerated.expiresAt);
  expect(afterRegenerate.some((intent) => intent.reference === initialReference && intent.status === 'EXPIRED')).toBeTruthy();

  const invoiceState = await getInvoiceState(branchA.expiryInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');

  await expirePublicPaymentToken(branchA.expiryInvoice.invoiceId);
  const expiredPublicContext = await playwrightRequest.newContext();
  try {
    const expiredPublicReadResponse = await expiredPublicContext.get(`${apiURL}/public/invoices/${secondGenerated.token}`);
    expect(expiredPublicReadResponse.status()).toBe(404);
  } finally {
    await expiredPublicContext.dispose();
  }
});

test('cross-branch staff cannot create read or cancel another branch payment intent through payment-link routes', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  const beforeIntents = await getPaymentIntents(branchA.linkInvoice.invoiceId);

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));

  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(404);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(404);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(404);

  const afterIntents = await getPaymentIntents(branchA.linkInvoice.invoiceId);
  expect(afterIntents).toHaveLength(beforeIntents.length);
});

test('public read exposes safe payment reference only and public clients cannot create intents directly', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generated = await generatePaymentLink(request, apiURL, branchA.uploadInvoice.invoiceId);
  const [intent] = (await getPaymentIntents(branchA.uploadInvoice.invoiceId)).filter((candidate) => candidate.status === 'ACTIVE');
  expect(intent).toBeTruthy();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicReadResponse = await publicContext.get(`${apiURL}/public/invoices/${generated.token}`);
    expect(publicReadResponse.status()).toBe(200);
    const publicInvoice = (await publicReadResponse.json()) as PublicInvoiceResponse;
    expect(publicInvoice.invoiceNumber).toBe(branchA.uploadInvoice.invoiceNumber);
    expect(publicInvoice.paymentStatus).toBe('AWAITING_PAYMENT');
    expect(publicInvoice.paymentIntent?.reference).toBe(intent.reference);
    expect(publicInvoice.paymentIntent?.expectedAmount).toBe('1070');
    expect(publicInvoice.paymentIntent?.currency).toBe('THB');
    expect(publicInvoice.paymentIntent?.id).toBeUndefined();
    expect(publicInvoice.paymentIntent?.branchId).toBeUndefined();
    expectNoUnsafePaymentIntentFields(publicInvoice);

    const publicGenerateResponse = await publicContext.post(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/public-payment-link`);
    expect(publicGenerateResponse.status()).toBe(401);

    const publicRevokeResponse = await publicContext.patch(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/public-payment-link/revoke`);
    expect(publicRevokeResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
});

test('public upload remains pending verification and staff verification remains the path to PAID', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generated = await generatePaymentLink(request, apiURL, branchA.uploadInvoice.invoiceId);

  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await publicContext.post(`${apiURL}/public/invoices/${generated.token}/payment-slips/upload`, {
      multipart: {
        amount: '1070',
        method: 'PROMPTPAY',
        slip: {
          name: 'payment-intent-slip.png',
          mimeType: 'image/png',
          buffer: ONE_PIXEL_PNG,
        },
      },
    });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as { paymentStatus: PaymentStatus; paymentIntentId?: string };
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.paymentIntentId).toBeUndefined();

    const pendingState = await getInvoiceState(branchA.uploadInvoice.invoiceId);
    expect(pendingState?.status).toBe('ISSUED');
    expect(pendingState?.payments[0].status).toBe('PENDING_VERIFICATION');

    const verifyResponse = await request.patch(`${apiURL}/invoices/${branchA.uploadInvoice.invoiceId}/payments/${pendingState!.payments[0].id}/verify`);
    expect(verifyResponse.status()).toBe(200);

    const paidState = await getInvoiceState(branchA.uploadInvoice.invoiceId);
    expect(paidState?.status).toBe('PAID');
    expect(paidState?.payments[0].status).toBe('VERIFIED');
  } finally {
    await publicContext.dispose();
  }
});

test('revoke cancels active PaymentIntent without marking invoice paid', async ({ request }) => {
  const { branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  await generatePaymentLink(request, apiURL, branchB.linkInvoice.invoiceId);

  const activeBeforeRevoke = (await getPaymentIntents(branchB.linkInvoice.invoiceId)).filter((intent) => intent.status === 'ACTIVE');
  expect(activeBeforeRevoke).toHaveLength(1);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchB.linkInvoice.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);

  const metadataAfterRevokeResponse = await request.get(`${apiURL}/invoices/${branchB.linkInvoice.invoiceId}/public-payment-link`);
  expect(metadataAfterRevokeResponse.status()).toBe(200);
  const metadataAfterRevoke = (await metadataAfterRevokeResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadataAfterRevoke.paymentIntent?.status).toBe('CANCELLED');
  expect(metadataAfterRevoke.paymentIntent?.id).toBeUndefined();
  expect(metadataAfterRevoke.paymentIntent?.branchId).toBeUndefined();
  expectNoUnsafePaymentIntentFields(metadataAfterRevoke);

  const intents = await getPaymentIntents(branchB.linkInvoice.invoiceId);
  expect(intents.some((intent) => intent.status === 'ACTIVE')).toBeFalsy();
  const cancelledIntent = intents.find((intent) => intent.status === 'CANCELLED');
  expect(cancelledIntent).toBeTruthy();
  expect(cancelledIntent!.cancelledAt).toBeTruthy();
  expect(cancelledIntent!.cancelledByUserId).toBeTruthy();

  const invoiceState = await getInvoiceState(branchB.linkInvoice.invoiceId);
  expect(invoiceState?.status).toBe('ISSUED');
});
