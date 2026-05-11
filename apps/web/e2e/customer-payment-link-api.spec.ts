// RTE: Verifies public invoice payment link token security, customer-safe reads, and public slip upload API.
// Boundary: API proof only; does not render public pages, send LINE, run OCR, or auto-verify payments.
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
  'prisma/migrations/20260511033000_add_invoice_public_payment_token_fields',
  'prisma/migrations/20260511033000_add_invoice_public_payment_token_fields/migration.sql',
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'prisma/migrations/20260511160000_add_notification_event_outbox',
  'prisma/migrations/20260511160000_add_notification_event_outbox/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/notifications',
  'apps/api/src/notifications/',
  'apps/api/src/notifications/notification-events.service.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/api/src/invoices/public-invoices.controller.ts',
  'apps/api/src/invoices/public-payment-token.ts',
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
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

type UserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'DISPATCHER' | 'TECHNICIAN';
type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

type LoginCredentials = {
  email: string;
  password: string;
};

type PublicPaymentLinkResponse = {
  token: string;
  publicPath: string;
  publicUrl: string | null;
  expiresAt: string;
};

type PublicPaymentLinkMetadata = {
  enabled: boolean;
  status: 'NOT_CREATED' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';
  createdAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  token?: string;
};

type PublicInvoiceResponse = {
  invoiceNumber: string;
  total: string;
  dueAt: string | null;
  paymentStatus: 'AWAITING_PAYMENT' | 'PENDING_VERIFICATION' | 'PAID' | 'CLOSED';
  paymentInstructions: {
    invoiceNumber: string;
    total: string;
    dueAt: string | null;
  };
  customer: {
    fullName: string;
  };
  service: {
    type: string;
    locationLabel: string;
  };
  business: {
    name: string;
  };
};

type PublicUploadPaymentSlipResponse = {
  paymentStatus: 'PENDING_VERIFICATION';
  method: 'PROMPTPAY' | 'TRANSFER';
  amount: string;
  reference: string | null;
  submittedAt: string;
  paidAt: string;
};

type StaffInvoiceResponse = {
  status: InvoiceStatus;
  payments: Array<{
    id: string;
    status: 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
  }>;
};

type BranchFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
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
        role: UserRole;
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  customer: {
    create(args: {
      data: { branchId: string; fullName: string; phone: string; notes: string };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: {
      data: { customerId: string; label: string; addressLine1: string };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  job: {
    create(args: {
      data: {
        branchId: string;
        customerId: string;
        serviceLocationId: string;
        technicianId?: string;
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
    update(args: {
      where: { id: string };
      data: {
        publicPaymentTokenExpiresAt?: Date;
        publicPaymentTokenRevokedAt?: Date | null;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    findFirst(args: {
      where: { invoiceId: string };
      orderBy: { createdAt: 'desc' };
      select: { id: true; invoiceId: true; status: true; slipObjectKey: true };
    }): Promise<{ id: string; invoiceId: string; status: string; slipObjectKey: string | null } | null>;
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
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
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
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

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);
const OVERSIZED_SLIP_BYTES = 5 * 1024 * 1024 + 1;

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[customer-payment-link-api] skipped: ${reason}`);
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

function buildCredentials(role: string, suffix: string): LoginCredentials {
  return {
    email: `${role.toLowerCase()}-customer-pay-link-${suffix}@example.com`,
    password: `CustomerPayLink-${role}-${suffix}-Aa1!`,
  };
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Customer Pay Link`,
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
      fullName: `E2E Customer Pay ${label} ${suffix}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `internal customer notes must not leak ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Customer safe location ${label}`,
      addressLine1: `Internal address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: `internal problem summary must not leak ${suffix}`,
      technicianNotes: `private technician notes must not leak ${suffix}`,
      internalCost: 111,
      customerPrice: 222,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-PUBLIC-${label}-${suffix}`.toUpperCase().slice(0, 64),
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
  const branchAId = `customer-pay-link-a-${suffix}`;
  const branchBId = `customer-pay-link-b-${suffix}`;
  const prisma = createPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Airbiz Branch A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Airbiz Branch B ${suffix}` }, select: { id: true } });
      setupState.createdBranchIds.push(branchA.id, branchB.id);

      for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT', 'DISPATCHER', 'TECHNICIAN'] as UserRole[]) {
        const credentials = buildCredentials(role, suffix);
        setupState.credentials[role] = credentials;
        await createUserFixture(transaction, branchA.id, role, credentials);
      }

      const branchBCredentials = buildCredentials('BRANCH_B_ACCOUNTANT', suffix);
      setupState.credentials.BRANCH_B_ACCOUNTANT = branchBCredentials;
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBCredentials);

      setupState.branchA = await createInvoiceFixture(transaction, branchA.id, suffix, 'A');
      setupState.branchB = await createInvoiceFixture(transaction, branchB.id, suffix, 'B');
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
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment link fixture setup blocked');
  expect(setupState.branchA, 'Branch A fixture should be created').not.toBeNull();
  expect(setupState.branchB, 'Branch B fixture should be created').not.toBeNull();

  return {
    branchA: setupState.branchA as BranchFixture,
    branchB: setupState.branchB as BranchFixture,
    credentials: setupState.credentials,
  };
}

function getCredentials(credentials: SetupState['credentials'], role: UserRole | 'BRANCH_B_ACCOUNTANT') {
  const selected = credentials[role];
  expect(selected, `${role} credentials should be created`).toBeTruthy();
  return selected as LoginCredentials;
}

function expectNoUnsafePublicFields(value: unknown) {
  const serialized = JSON.stringify(value);

  for (const forbidden of [
    'branchId',
    'technicianId',
    'technicianNotes',
    'internalCost',
    'internal staff',
    'private technician',
    'problemSummary',
    'slipObjectKey',
    'verifiedById',
    'payments',
    'publicPaymentTokenHash',
    'verify',
    'reject',
  ]) {
    expect(serialized.includes(forbidden), `public response must not expose ${forbidden}`).toBeFalsy();
  }
}

async function uploadPublicPaymentSlip(
  request: APIRequestContext,
  apiURL: string,
  token: string,
  options?: {
    queryBranchId?: string;
    bodyBranchId?: string;
    omitSlip?: boolean;
    mimeType?: string;
    buffer?: Buffer;
    amount?: string;
  },
) {
  const multipart: Record<string, string | { name: string; mimeType: string; buffer: Buffer }> = {
    amount: options?.amount ?? '1070',
    method: 'PROMPTPAY',
    reference: `public-slip-${Date.now()}`,
  };

  if (options?.bodyBranchId) {
    multipart.branchId = options.bodyBranchId;
  }

  if (!options?.omitSlip) {
    const mimeType = options?.mimeType ?? 'image/png';
    multipart.slip = {
      name: `public-invoice-slip-${Date.now()}.${mimeType === 'text/plain' ? 'txt' : 'png'}`,
      mimeType,
      buffer: options?.buffer ?? ONE_PIXEL_PNG,
    };
  }

  const query = options?.queryBranchId ? `?branchId=${encodeURIComponent(options.queryBranchId)}` : '';

  return request.post(`${apiURL}/public/invoices/${token}/payment-slips/upload${query}`, {
    multipart,
  });
}

async function findLatestPayment(invoiceId: string) {
  const prisma = createPrismaClient();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, invoiceId: true, status: true, slipObjectKey: true },
    });
  } finally {
    await prisma.$disconnect();
  }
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

test('staff payment link generation rejects unauthenticated and disallowed roles', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const unauthenticatedResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(unauthenticatedResponse.status()).toBe(401);

  await authenticateApiRequest(request, getCredentials(credentials, 'TECHNICIAN'));
  const technicianResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(technicianResponse.status()).toBe(403);

  await authenticateApiRequest(request, getCredentials(credentials, 'DISPATCHER'));
  const dispatcherResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(dispatcherResponse.status()).toBe(403);
});

test('owner admin and accountant can generate branch-scoped payment links', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  for (const role of ['OWNER', 'ADMIN', 'ACCOUNTANT'] as const) {
    await authenticateApiRequest(request, getCredentials(credentials, role));
    const response = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
    expect(response.status()).toBe(201);
    const body = (await response.json()) as PublicPaymentLinkResponse;
    expect(body.token).toBeTruthy();
    expect(body.publicPath).toBe(`/pay/${body.token}`);
    expect(body.expiresAt).toBeTruthy();
  }
});

test('cross-branch staff cannot generate read or revoke another branch payment link', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));

  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(404);

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(404);

  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(404);
});

test('metadata route does not return plaintext token', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  expect(generated.token).toBeTruthy();

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(200);
  const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadata.enabled).toBeTruthy();
  expect(metadata.status).toBe('ACTIVE');
  expect(metadata.token).toBeUndefined();
  expect(JSON.stringify(metadata).includes(generated.token)).toBeFalsy();
});

test('generated token reads a customer-safe public invoice payload only', async ({ request }) => {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;

  const publicResponse = await request.get(`${apiURL}/public/invoices/${generated.token}?branchId=${branchB.branchId}`);
  expect(publicResponse.status()).toBe(200);
  const publicInvoice = (await publicResponse.json()) as PublicInvoiceResponse;

  expect(publicInvoice.invoiceNumber).toBe(branchA.invoiceNumber);
  expect(publicInvoice.total).toBe('1070');
  expect(publicInvoice.paymentStatus).toBe('AWAITING_PAYMENT');
  expect(publicInvoice.paymentInstructions.invoiceNumber).toBe(branchA.invoiceNumber);
  expect(publicInvoice.customer.fullName).toContain('E2E Customer Pay');
  expect(publicInvoice.service.type).toContain('Aircon cleaning');
  expect(publicInvoice.service.locationLabel).toContain('Customer safe location');
  expect(publicInvoice.business.name).toContain('Airbiz Branch A');
  expectNoUnsafePublicFields(publicInvoice);

  const detailResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}`);
  const staffInvoice = (await detailResponse.json()) as { status: InvoiceStatus };
  expect(staffInvoice.status).toBe('ISSUED');
});

test('valid token uploads slip as pending verification while staff verification remains required', async ({ request }) => {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'OWNER'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;

  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, { queryBranchId: branchB.branchId });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as PublicUploadPaymentSlipResponse;
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.method).toBe('PROMPTPAY');
    expect(uploadBody.amount).toBe('1070');
    expectNoUnsafePublicFields(uploadBody);

    const payment = await findLatestPayment(branchA.invoiceId);
    expect(payment, 'public upload should create a branch-scoped payment').toBeTruthy();
    expect(payment!.invoiceId).toBe(branchA.invoiceId);
    expect(payment!.status).toBe('PENDING_VERIFICATION');
    expect(payment!.slipObjectKey).toBeTruthy();

    const publicInvoiceResponse = await publicContext.get(`${apiURL}/public/invoices/${generated.token}`);
    expect(publicInvoiceResponse.status()).toBe(200);
    const publicInvoice = (await publicInvoiceResponse.json()) as PublicInvoiceResponse;
    expect(publicInvoice.paymentStatus).toBe('PENDING_VERIFICATION');
    expectNoUnsafePublicFields(publicInvoice);

    const detailResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}`);
    expect(detailResponse.status()).toBe(200);
    const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
    expect(staffInvoice.status).toBe('ISSUED');
    expect(staffInvoice.payments.some((candidate) => candidate.id === payment!.id && candidate.status === 'PENDING_VERIFICATION')).toBeTruthy();

    const unauthenticatedSlipViewResponse = await publicContext.get(
      `${apiURL}/invoices/${branchA.invoiceId}/payments/${payment!.id}/slip-file`,
    );
    expect(unauthenticatedSlipViewResponse.status()).toBe(401);

    const verifyResponse = await request.patch(`${apiURL}/invoices/${branchA.invoiceId}/payments/${payment!.id}/verify`);
    expect(verifyResponse.status()).toBe(200);

    const paidDetailResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}`);
    expect(paidDetailResponse.status()).toBe(200);
    const paidInvoice = (await paidDetailResponse.json()) as StaffInvoiceResponse;
    expect(paidInvoice.status).toBe('PAID');
    expect(paidInvoice.payments.some((candidate) => candidate.id === payment!.id && candidate.status === 'VERIFIED')).toBeTruthy();
  } finally {
    await publicContext.dispose();
  }
});

test('public slip upload validates file presence mime and size', async ({ request }) => {
  const { branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchB.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;

  const publicContext = await playwrightRequest.newContext();
  try {
    const missingSlipResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, { omitSlip: true });
    expect(missingSlipResponse.status()).toBe(400);

    const invalidMimeResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      mimeType: 'text/plain',
      buffer: Buffer.from('not an image'),
    });
    expect(invalidMimeResponse.status()).toBe(400);

    const oversizedResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
    });
    expect([400, 413]).toContain(oversizedResponse.status());
  } finally {
    await publicContext.dispose();
  }
});

test('public slip upload rejects branchId in multipart body', async ({ request }) => {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  await authenticateApiRequest(request, getCredentials(credentials, 'BRANCH_B_ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchB.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;

  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, { bodyBranchId: branchA.branchId });
    expect(uploadResponse.status()).toBe(400);

    const payment = await findLatestPayment(branchB.invoiceId);
    expect(payment).toBeNull();

    const detailResponse = await request.get(`${apiURL}/invoices/${branchB.invoiceId}`);
    expect(detailResponse.status()).toBe(200);
    const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
    expect(staffInvoice.status).toBe('ISSUED');
  } finally {
    await publicContext.dispose();
  }
});

test('invalid expired and revoked tokens are rejected without invoice disclosure', async ({ request }) => {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const invalidResponse = await request.get(`${apiURL}/public/invoices/not-a-real-token`);
  expect(invalidResponse.status()).toBe(404);
  const invalidUploadResponse = await uploadPublicPaymentSlip(request, apiURL, 'not-a-real-token');
  expect(invalidUploadResponse.status()).toBe(404);

  await authenticateApiRequest(request, getCredentials(credentials, 'ADMIN'));
  const expiredGenerateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const expiredGenerated = (await expiredGenerateResponse.json()) as PublicPaymentLinkResponse;

  const prisma = createPrismaClient();
  try {
    await prisma.invoice.update({
      where: { id: branchA.invoiceId },
      data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60 * 1000) },
      select: { id: true },
    });
  } finally {
    await prisma.$disconnect();
  }

  const expiredResponse = await request.get(`${apiURL}/public/invoices/${expiredGenerated.token}`);
  expect(expiredResponse.status()).toBe(404);
  const expiredUploadResponse = await uploadPublicPaymentSlip(request, apiURL, expiredGenerated.token);
  expect(expiredUploadResponse.status()).toBe(404);

  const revokedGenerateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const revokedGenerated = (await revokedGenerateResponse.json()) as PublicPaymentLinkResponse;
  const revokeResponse = await request.patch(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link/revoke`);
  expect(revokeResponse.status()).toBe(200);

  const revokedResponse = await request.get(`${apiURL}/public/invoices/${revokedGenerated.token}`);
  expect(revokedResponse.status()).toBe(404);
  const revokedUploadResponse = await uploadPublicPaymentSlip(request, apiURL, revokedGenerated.token);
  expect(revokedUploadResponse.status()).toBe(404);
});
