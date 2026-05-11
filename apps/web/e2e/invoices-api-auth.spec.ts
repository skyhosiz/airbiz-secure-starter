// RTE: Verifies invoice/payment API auth, branch scope, and manual slip verification from local/dev fixtures.
// Boundary: API proof only; does not render UI, call bank APIs, store slip files, or issue tax receipts.
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { expect, test } from '@playwright/test';
import * as argon2 from '../../api/node_modules/argon2';
import { authenticateApiRequest, getApiURL } from './helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './helpers/safety-gate';

test.describe.configure({ mode: 'serial' });

const ALLOWED_DIRTY_PATHS = new Set([
  'prisma/schema.prisma',
  'prisma/migrations/20260510090000_add_payment_verification_fields',
  'prisma/migrations/20260510090000_add_payment_verification_fields/migration.sql',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/app/pay',
  'apps/web/app/pay/',
  'apps/web/app/pay/[token]/page.tsx',
  'apps/web/app/pay/[token]/loading.tsx',
  'apps/web/app/pay/[token]/public-payment.api.ts',
  'apps/web/app/pay/[token]/PublicPaymentSlipForm.tsx',
  'apps/web/app/invoices/[id]/page.tsx',
  'apps/web/app/invoices/InvoicePublicPaymentLinkControls.tsx',
  'apps/web/app/invoices/invoices.api.ts',
  'apps/web/app/payments',
  'apps/web/app/payments/',
  'apps/web/app/payments/review/page.tsx',
  'apps/web/components/Nav.tsx',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'ACCOUNTANT' | 'TECHNICIAN';
type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
type PaymentMethod = 'PROMPTPAY' | 'TRANSFER';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

type LoginCredentials = {
  email: string;
  password: string;
};

type InvoiceResponse = {
  id: string;
  jobId: string;
  status: InvoiceStatus;
  payments: PaymentResponse[];
};

type PaymentResponse = {
  id: string;
  invoiceId: string;
  status: PaymentStatus;
  method: PaymentMethod;
  slipObjectKey?: string | null;
  rejectionReason?: string | null;
};

type BranchFixture = {
  branchId: string;
  invoiceJobId: string;
  rejectJobId: string;
  branchScopeJobId: string;
  branchScopeInvoiceId?: string;
  branchScopePaymentId?: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  accountantCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
  primaryInvoiceId: string | null;
  primaryPaymentId: string | null;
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
    create(args: { data: { branchId: string; fullName: string; phone: string }; select: { id: true } }): Promise<{ id: string }>;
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
      };
      select: { id: true };
    }): Promise<{ id: string }>;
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
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: {
      where: {
        OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }>;
      };
    }): Promise<unknown>;
  };
  notificationEvent: {
    deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown>;
  };
  jobPhoto: {
    deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  residue: 'none',
  branchA: null,
  branchB: null,
  accountantCredentials: null,
  technicianCredentials: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
  createdPaymentIds: [],
  primaryInvoiceId: null,
  primaryPaymentId: null,
};

function readEnv(name: string) {
  return process.env[name]?.trim() ?? '';
}

function setSetupBlocker(reason: string): void {
  setupState.blocker = reason;
  console.warn(`[invoices-api-auth] skipped: ${reason}`);
}

function createPrismaClient(): PrismaClientLike {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const prismaModule = require(prismaModulePath) as { PrismaClient: new () => PrismaClientLike };

  return new prismaModule.PrismaClient();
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
    return 'api-health-unreachable';
  }

  const webURL = readEnv('PLAYWRIGHT_BASE_URL') || 'http://localhost:3000';
  if (!(await assertWebReachable(webURL))) {
    return 'web-login-unreachable';
  }

  return null;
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

function futureScheduledStart(offsetHours = 1) {
  return new Date(Date.now() + offsetHours * 60 * 60 * 1000);
}

function buildCredentials(prefix: string): LoginCredentials {
  const suffix = uniqueSuffix();

  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `Invoices-${suffix}-Aa1!`,
  };
}

function skipIfSetupBlocked() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'invoices-api-auth fixture setup blocked');
}

function getFixturesOrSkip() {
  skipIfSetupBlocked();
  expect(setupState.branchA, 'Branch A fixture should be created by spec setup').not.toBeNull();
  expect(setupState.branchB, 'Branch B fixture should be created by spec setup').not.toBeNull();
  expect(setupState.accountantCredentials, 'accountant credentials should be created by spec setup').not.toBeNull();
  expect(setupState.technicianCredentials, 'technician credentials should be created by spec setup').not.toBeNull();

  return {
    branchA: setupState.branchA as BranchFixture,
    branchB: setupState.branchB as BranchFixture,
    accountantCredentials: setupState.accountantCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
  };
}

async function createUserFixture(
  prisma: PrismaClientLike,
  branchId: string,
  role: UserRole,
  credentials: LoginCredentials,
  fullName: string,
) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName,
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

  return user;
}

async function createJobFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Invoices E2E Customer ${label} ${suffix}`,
      phone: `080${randomBytes(4).toString('hex').slice(0, 7)}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Invoices E2E Location ${label}`,
      addressLine1: `Invoices E2E Address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Invoice payment E2E ${label}`,
      scheduledStart: futureScheduledStart(1),
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  return job.id;
}

async function createBranchFixture(prisma: PrismaClientLike, branchId: string, suffix: string, label: string) {
  const invoiceJobId = await createJobFixture(prisma, branchId, suffix, `${label} invoice`);
  const rejectJobId = await createJobFixture(prisma, branchId, suffix, `${label} reject`);
  const branchScopeJobId = await createJobFixture(prisma, branchId, suffix, `${label} branch scope`);

  return {
    branchId,
    invoiceJobId,
    rejectJobId,
    branchScopeJobId,
  };
}

async function createBranchBInvoiceAndPayment(prisma: PrismaClientLike, branchB: BranchFixture, suffix: string) {
  const invoice = await prisma.invoice.create({
    data: {
      jobId: branchB.branchScopeJobId,
      invoiceNumber: `INV-B-${suffix}`,
      status: 'ISSUED',
      subtotal: 1200,
      taxAmount: 84,
      total: 1284,
      issuedAt: new Date(),
    },
    select: { id: true },
  });
  setupState.createdInvoiceIds.push(invoice.id);

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
      method: 'PROMPTPAY',
      status: 'PENDING_VERIFICATION',
      amount: 1284,
      reference: `branch-b-${suffix}`,
      slipObjectKey: `e2e/invoices/${suffix}/branch-b-slip.jpg`,
      submittedAt: new Date(),
      paidAt: new Date(),
    },
    select: { id: true },
  });
  setupState.createdPaymentIds.push(payment.id);

  branchB.branchScopeInvoiceId = invoice.id;
  branchB.branchScopePaymentId = payment.id;
}

async function createSelfContainedFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `invoice-branch-a-${suffix}`;
  const branchBId = `invoice-branch-b-${suffix}`;
  const accountantCredentials = buildCredentials('accountant-invoices-e2e');
  const technicianCredentials = buildCredentials('technician-invoices-e2e');
  const prisma = createPrismaClient();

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

async function deactivateCreatedUsers() {
  if (setupState.createdUserIds.length === 0) {
    return;
  }

  const prisma = createPrismaClient();

  try {
    await prisma.user.updateMany({
      where: { id: { in: setupState.createdUserIds } },
      data: { isActive: false },
    });
  } catch {
    console.warn('[invoices-api-auth] cleanup warning: created users could not be deactivated');
  } finally {
    await prisma.$disconnect();
  }
}

async function teardownSelfContainedFixtures() {
  const prisma = createPrismaClient();

  try {
    const createdEntityIds = [
      ...setupState.createdBranchIds,
      ...setupState.createdUserIds,
      ...setupState.createdCustomerIds,
      ...setupState.createdServiceLocationIds,
      ...setupState.createdJobIds,
      ...setupState.createdInvoiceIds,
      ...setupState.createdPaymentIds,
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: setupState.createdBranchIds } } });
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: setupState.createdJobIds } } });
    await prisma.payment.deleteMany({ where: { id: { in: setupState.createdPaymentIds } } });
    await prisma.invoice.deleteMany({ where: { id: { in: setupState.createdInvoiceIds } } });
    await prisma.job.deleteMany({ where: { id: { in: setupState.createdJobIds } } });
    await prisma.serviceLocation.deleteMany({ where: { id: { in: setupState.createdServiceLocationIds } } });
    await prisma.customer.deleteMany({ where: { id: { in: setupState.createdCustomerIds } } });
    await prisma.user.deleteMany({ where: { id: { in: setupState.createdUserIds } } });
    await prisma.branch.deleteMany({ where: { id: { in: setupState.createdBranchIds } } });

    setupState.cleanup = 'completed';
    setupState.residue = 'none';
  } catch {
    setupState.cleanup = 'incomplete';
    setupState.residue = 'created fixture rows may remain';
    console.warn('[invoices-api-auth] cleanup warning: fixture delete was incomplete; created users will be deactivated');
    await deactivateCreatedUsers();
  } finally {
    await prisma.$disconnect();
  }
}

test.beforeAll(async () => {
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
});

test.afterAll(async () => {
  if (setupState.createdBranchIds.length === 0 && setupState.createdUserIds.length === 0) {
    setupState.cleanup = 'not-needed';
    return;
  }

  await teardownSelfContainedFixtures();
});

test('invoice API rejects unauthenticated access', async ({ request }) => {
  skipIfSetupBlocked();
  const apiURL = getApiURL();

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(401);

  const createResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: 'not-a-real-job-id',
      subtotal: 1000,
    },
  });
  expect(createResponse.status()).toBe(401);

  const verifyResponse = await request.patch(`${apiURL}/invoices/not-real/payments/not-real/verify`);
  expect(verifyResponse.status()).toBe(401);
});

test('invoice API rejects technician role', async ({ request }) => {
  const apiURL = getApiURL();
  const { technicianCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, technicianCredentials);

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(403);
});

test('accountant can create, list, and read a branch-scoped invoice', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, branchB, accountantCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, accountantCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const createResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: branchA.invoiceJobId,
      subtotal: 1000,
      taxAmount: 70,
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const invoice = (await createResponse.json()) as InvoiceResponse;
  expect(invoice.id).toBeTruthy();
  expect(invoice.jobId).toBe(branchA.invoiceJobId);
  expect(invoice.status).toBe('ISSUED');
  setupState.createdInvoiceIds.push(invoice.id);
  setupState.primaryInvoiceId = invoice.id;

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(200);
  const invoices = (await listResponse.json()) as InvoiceResponse[];
  expect(invoices.some((candidate) => candidate.id === invoice.id)).toBeTruthy();
  expect(invoices.some((candidate) => candidate.id === branchB.branchScopeInvoiceId)).toBeFalsy();

  const detailResponse = await request.get(`${apiURL}/invoices/${invoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const detail = (await detailResponse.json()) as InvoiceResponse;
  expect(detail.id).toBe(invoice.id);
  expect(detail.payments).toEqual([]);
});

test('Branch A accountant cannot read or update Branch B invoice payments', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchB, accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);

  expect(branchB.branchScopeInvoiceId, 'Branch B invoice fixture should exist').toBeTruthy();
  expect(branchB.branchScopePaymentId, 'Branch B payment fixture should exist').toBeTruthy();

  const detailResponse = await request.get(`${apiURL}/invoices/${branchB.branchScopeInvoiceId}`);
  expect(detailResponse.status()).toBe(404);

  const verifyResponse = await request.patch(
    `${apiURL}/invoices/${branchB.branchScopeInvoiceId}/payments/${branchB.branchScopePaymentId}/verify`,
  );
  expect(verifyResponse.status()).toBe(404);

  const rejectResponse = await request.patch(
    `${apiURL}/invoices/${branchB.branchScopeInvoiceId}/payments/${branchB.branchScopePaymentId}/reject`,
    { data: { rejectionReason: 'Branch scope proof' } },
  );
  expect(rejectResponse.status()).toBe(404);
});

test('payment slip submission creates a pending verification payment', async ({ request }) => {
  const apiURL = getApiURL();
  const { accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);
  expect(setupState.primaryInvoiceId, 'primary invoice should be created before payment slip test').toBeTruthy();

  const slipObjectKey = `e2e/invoices/${uniqueSuffix()}/promptpay-slip.jpg`;
  const response = await request.post(`${apiURL}/invoices/${setupState.primaryInvoiceId}/payment-slips`, {
    data: {
      amount: 1070,
      method: 'PROMPTPAY',
      slipObjectKey,
      reference: `promptpay-${Date.now()}`,
    },
  });
  expect(response.status()).toBe(201);

  const payment = (await response.json()) as PaymentResponse;
  expect(payment.id).toBeTruthy();
  expect(payment.invoiceId).toBe(setupState.primaryInvoiceId);
  expect(payment.status).toBe('PENDING_VERIFICATION');
  expect(payment.method).toBe('PROMPTPAY');
  expect(payment.slipObjectKey).toBe(slipObjectKey);
  setupState.createdPaymentIds.push(payment.id);
  setupState.primaryPaymentId = payment.id;
});

test('payment verification marks payment verified and invoice paid', async ({ request }) => {
  const apiURL = getApiURL();
  const { accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);
  expect(setupState.primaryInvoiceId, 'primary invoice should exist before verify test').toBeTruthy();
  expect(setupState.primaryPaymentId, 'primary payment should exist before verify test').toBeTruthy();

  const verifyResponse = await request.patch(
    `${apiURL}/invoices/${setupState.primaryInvoiceId}/payments/${setupState.primaryPaymentId}/verify`,
  );
  expect(verifyResponse.status()).toBe(200);

  const payment = (await verifyResponse.json()) as PaymentResponse;
  expect(payment.status).toBe('VERIFIED');

  const detailResponse = await request.get(`${apiURL}/invoices/${setupState.primaryInvoiceId}`);
  expect(detailResponse.status()).toBe(200);
  const invoice = (await detailResponse.json()) as InvoiceResponse;
  expect(invoice.status).toBe('PAID');
  expect(invoice.payments.some((candidate) => candidate.id === setupState.primaryPaymentId && candidate.status === 'VERIFIED')).toBeTruthy();
});

test('payment rejection marks payment rejected and leaves invoice unpaid', async ({ request }) => {
  const apiURL = getApiURL();
  const { branchA, accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);

  const invoiceResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: branchA.rejectJobId,
      subtotal: 800,
      taxAmount: 56,
    },
  });
  expect(invoiceResponse.status()).toBe(201);
  const invoice = (await invoiceResponse.json()) as InvoiceResponse;
  setupState.createdInvoiceIds.push(invoice.id);

  const slipResponse = await request.post(`${apiURL}/invoices/${invoice.id}/payment-slips`, {
    data: {
      amount: 856,
      method: 'TRANSFER',
      slipObjectKey: `e2e/invoices/${uniqueSuffix()}/transfer-slip.jpg`,
      reference: `transfer-${Date.now()}`,
    },
  });
  expect(slipResponse.status()).toBe(201);
  const payment = (await slipResponse.json()) as PaymentResponse;
  setupState.createdPaymentIds.push(payment.id);
  expect(payment.status).toBe('PENDING_VERIFICATION');

  const rejectResponse = await request.patch(`${apiURL}/invoices/${invoice.id}/payments/${payment.id}/reject`, {
    data: { rejectionReason: 'Slip amount did not match invoice total' },
  });
  expect(rejectResponse.status()).toBe(200);
  const rejectedPayment = (await rejectResponse.json()) as PaymentResponse;
  expect(rejectedPayment.status).toBe('REJECTED');
  expect(rejectedPayment.rejectionReason).toBe('Slip amount did not match invoice total');

  const detailResponse = await request.get(`${apiURL}/invoices/${invoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const invoiceDetail = (await detailResponse.json()) as InvoiceResponse;
  expect(invoiceDetail.status).toBe('ISSUED');
  expect(invoiceDetail.payments.some((candidate) => candidate.id === payment.id && candidate.status === 'REJECTED')).toBeTruthy();
});
