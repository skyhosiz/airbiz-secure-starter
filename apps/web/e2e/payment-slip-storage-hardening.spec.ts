// RTE: Verifies payment slip evidence storage hardening for staff and public upload flows.
// Boundary: API/storage proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, bank APIs, or object storage migration.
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
  'prisma/migrations/20260511100000_add_payment_intent_foundation',
  'prisma/migrations/20260511100000_add_payment_intent_foundation/migration.sql',
  'apps/api/src/app.module.ts',
  'apps/api/src/invoices/invoice-slip.rules.ts',
  'apps/api/src/invoices/invoices.controller.ts',
  'apps/api/src/invoices/invoices.service.ts',
  'apps/api/src/invoices/payment-intent-lifecycle.service.ts',
  'apps/api/src/invoices/payment-link-lifecycle.service.ts',
  'apps/api/src/invoices/payment-review.service.ts',
  'apps/api/src/invoices/payment-slip-storage.service.ts',
  'apps/web/e2e/payment-notification-outbox.spec.ts',
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);
const MINIMAL_JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
const MINIMAL_WEBP = Buffer.from('RIFF\x04\x00\x00\x00WEBPVP8 ', 'binary');
const OVERSIZED_SLIP_BYTES = 5 * 1024 * 1024 + 1;

type UserRole = 'OWNER';
type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

type InvoiceFixture = {
  id: string;
  invoiceNumber: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchId: string | null;
  ownerCredentials: LoginCredentials | null;
  staffInvoice: InvoiceFixture | null;
  publicInvoice: InvoiceFixture | null;
  rejectedInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
};

type PaymentRecord = {
  id: string;
  invoiceId: string;
  status: PaymentStatus;
  slipObjectKey: string | null;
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
    findFirst(args: {
      where: { id: string };
      select: { status: true; payments: { select: { id: true; status: true; invoiceId: true; slipObjectKey: true }; orderBy: { createdAt: 'desc' } } };
    }): Promise<{ status: InvoiceStatus; payments: PaymentRecord[] } | null>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    count(args: { where: { invoiceId: string } }): Promise<number>;
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: {
    deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown>;
  };
  $disconnect(): Promise<void>;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchId: null,
  ownerCredentials: null,
  staffInvoice: null,
  publicInvoice: null,
  rejectedInvoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function recordBlocker(reason: string) {
  setupState.blocker = setupState.blocker ?? reason;
  console.warn(`[payment-slip-storage-hardening] skipped: ${reason}`);
}

function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `slip-hardening-owner-${suffix}@example.com`,
    password: `SlipHardening-${suffix}-Aa1!`,
  };
}

async function createOwner(prisma: PrismaClientLike, branchId: string, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: 'Slip Storage Hardening Owner',
      email: credentials.email,
      passwordHash: await hashPassword(credentials.password),
      passwordResetRequired: false,
      passwordChangedAt: null,
      passwordResetRequiredAt: null,
      passwordResetExpiresAt: null,
      role: 'OWNER',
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
      fullName: `Slip Hardening Customer ${label}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `Slip hardening note ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Slip hardening location ${label}`,
      addressLine1: '123 Storage Safety Road',
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning slip hardening ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: 'E2E payment slip storage hardening',
      technicianNotes: 'Do not expose storage evidence internals',
      internalCost: 500,
      customerPrice: 1070,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-SLIP-HARDEN-${suffix}-${label}`.toUpperCase(),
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

  return invoice;
}

async function createFixtures() {
  const suffix = uniqueSuffix();
  const branchId = `slip-hardening-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const branch = await prisma.branch.create({
      data: { id: branchId, name: `Airbiz Slip Hardening ${suffix}` },
      select: { id: true },
    });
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

async function cleanupFixtures() {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: setupState.createdUserIds } },
          { entityId: { in: [...setupState.createdUserIds, ...setupState.createdInvoiceIds] } },
        ],
      },
    });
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
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'payment slip storage hardening fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.staffInvoice, 'staff invoice fixture should be created').toBeTruthy();
  expect(setupState.publicInvoice, 'public invoice fixture should be created').toBeTruthy();
  expect(setupState.rejectedInvoice, 'rejected invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    staffInvoice: setupState.staffInvoice as InvoiceFixture,
    publicInvoice: setupState.publicInvoice as InvoiceFixture,
    rejectedInvoice: setupState.rejectedInvoice as InvoiceFixture,
  };
}

async function getInvoicePaymentState(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.invoice.findFirst({
      where: { id: invoiceId },
      select: {
        status: true,
        payments: {
          select: { id: true, status: true, invoiceId: true, slipObjectKey: true },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function getPaymentCount(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.count({ where: { invoiceId } });
  } finally {
    await prisma.$disconnect();
  }
}

async function uploadStaffSlip(
  request: APIRequestContext,
  apiURL: string,
  invoiceId: string,
  file: { name: string; mimeType: string; buffer: Buffer },
) {
  return request.post(`${apiURL}/invoices/${invoiceId}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      slip: file,
    },
  });
}

async function generatePublicPaymentToken(request: APIRequestContext, apiURL: string, invoiceId: string) {
  const response = await request.post(`${apiURL}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  const body = (await response.json()) as { token: string };
  expect(body.token).toBeTruthy();
  return body.token;
}

async function uploadPublicSlip(
  request: APIRequestContext,
  apiURL: string,
  token: string,
  file: { name: string; mimeType: string; buffer: Buffer },
) {
  return request.post(`${apiURL}/public/invoices/${token}/payment-slips/upload`, {
    multipart: {
      amount: '1070',
      method: 'PROMPTPAY',
      slip: file,
    },
  });
}

function expectOpaqueSlipObjectKey(objectKey: string, invoiceId: string, originalFileName: string) {
  expect(objectKey).toMatch(/^payment-slips\/[a-f0-9]{24}\/[0-9a-f-]{36}-[a-f0-9]{16}\.(jpg|png|webp)$/);
  expect(objectKey).not.toContain(invoiceId);
  expect(objectKey).not.toContain(originalFileName);
  expect(objectKey).not.toContain('..');
  expect(objectKey).not.toContain('\\');
  expect(objectKey).not.toContain(':');
  expect(objectKey).not.toContain('data:');
}

test.beforeAll(async () => {
  const repoRoot = getRepoRoot();
  const dirtyPaths = getGitStatusPaths(repoRoot);
  const unexpectedDirtyPaths = assertAllowedDirtyPaths(dirtyPaths, ALLOWED_DIRTY_PATHS);

  if (unexpectedDirtyPaths.length > 0) {
    recordBlocker(`git-status-blocked:${unexpectedDirtyPaths.join(',')}`);
    return;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);
  if (databaseBlocker) {
    recordBlocker(databaseBlocker);
    return;
  }

  if (!(await assertApiReachable(process.env.PLAYWRIGHT_API_URL ?? 'http://localhost:4000'))) {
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
  if (setupState.createdBranchIds.length === 0) {
    return;
  }

  await cleanupFixtures();
});

test('staff upload accepts valid PNG JPEG and WebP evidence with protected nosniff slip view', async ({ request }) => {
  const { ownerCredentials, staffInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const validFiles = [
    { name: 'valid-staff-slip.png', mimeType: 'image/png', buffer: ONE_PIXEL_PNG, expectedContentType: 'image/png' },
    { name: 'valid-staff-slip.jpg', mimeType: 'image/jpeg', buffer: MINIMAL_JPEG, expectedContentType: 'image/jpeg' },
    { name: 'valid-staff-slip.webp', mimeType: 'image/webp', buffer: MINIMAL_WEBP, expectedContentType: 'image/webp' },
  ];

  for (const file of validFiles) {
    const uploadResponse = await uploadStaffSlip(request, apiURL, staffInvoice.id, file);
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as Record<string, unknown>;
    expect(uploadBody.status).toBe('PENDING_VERIFICATION');
    expect(uploadBody.slipObjectKey).toBeUndefined();

    const invoiceState = await getInvoicePaymentState(staffInvoice.id);
    expect(invoiceState?.status).toBe('ISSUED');
    const payment = invoiceState?.payments[0];
    expect(payment?.status).toBe('PENDING_VERIFICATION');
    expect(payment?.slipObjectKey).toBeTruthy();
    expectOpaqueSlipObjectKey(payment!.slipObjectKey!, staffInvoice.id, file.name);

    const slipViewResponse = await request.get(`${apiURL}/invoices/${staffInvoice.id}/payments/${payment!.id}/slip-file`);
    expect(slipViewResponse.status()).toBe(200);
    expect(slipViewResponse.headers()['content-type']).toContain(file.expectedContentType);
    expect(slipViewResponse.headers()['cache-control']).toContain('no-store');
    expect(slipViewResponse.headers()['x-content-type-options']).toBe('nosniff');

    const publicContext = await playwrightRequest.newContext();
    try {
      const unauthenticatedViewResponse = await publicContext.get(`${apiURL}/invoices/${staffInvoice.id}/payments/${payment!.id}/slip-file`);
      expect(unauthenticatedViewResponse.status()).toBe(401);
    } finally {
      await publicContext.dispose();
    }
  }
});

test('public upload accepts valid image evidence but remains pending verification only', async ({ request }) => {
  const { ownerCredentials, publicInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const token = await generatePublicPaymentToken(request, apiURL, publicInvoice.id);
  const publicContext = await playwrightRequest.newContext();
  try {
    const uploadResponse = await uploadPublicSlip(publicContext, apiURL, token, {
      name: 'valid-public-slip.png',
      mimeType: 'image/png',
      buffer: ONE_PIXEL_PNG,
    });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as Record<string, unknown>;
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.slipObjectKey).toBeUndefined();
    expect(uploadBody.id).toBeUndefined();

    const invoiceState = await getInvoicePaymentState(publicInvoice.id);
    expect(invoiceState?.status).toBe('ISSUED');
    const payment = invoiceState?.payments[0];
    expect(payment?.status).toBe('PENDING_VERIFICATION');
    expect(payment?.slipObjectKey).toBeTruthy();
    expectOpaqueSlipObjectKey(payment!.slipObjectKey!, publicInvoice.id, 'valid-public-slip.png');

    const unauthenticatedStaffViewResponse = await publicContext.get(
      `${apiURL}/invoices/${publicInvoice.id}/payments/${payment!.id}/slip-file`,
    );
    expect(unauthenticatedStaffViewResponse.status()).toBe(401);

    const publicSlipViewResponse = await publicContext.get(`${apiURL}/public/invoices/${token}/payments/${payment!.id}/slip-file`);
    expect(publicSlipViewResponse.status()).toBe(404);
  } finally {
    await publicContext.dispose();
  }
});

test('spoofed MIME and oversized slip evidence are rejected without unsafe state changes', async ({ request }) => {
  const { ownerCredentials, rejectedInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, ownerCredentials);

  const initialPaymentCount = await getPaymentCount(rejectedInvoice.id);

  const spoofedStaffResponse = await uploadStaffSlip(request, apiURL, rejectedInvoice.id, {
    name: 'spoofed-staff-slip.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not a png image'),
  });
  expect(spoofedStaffResponse.status()).toBe(400);

  const token = await generatePublicPaymentToken(request, apiURL, rejectedInvoice.id);
  const publicContext = await playwrightRequest.newContext();
  try {
    const spoofedPublicResponse = await uploadPublicSlip(publicContext, apiURL, token, {
      name: 'spoofed-public-slip.jpg',
      mimeType: 'image/jpeg',
      buffer: ONE_PIXEL_PNG,
    });
    expect(spoofedPublicResponse.status()).toBe(400);

    const oversizedResponse = await uploadPublicSlip(publicContext, apiURL, token, {
      name: 'oversized-slip.png',
      mimeType: 'image/png',
      buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
    });
    expect([400, 413]).toContain(oversizedResponse.status());
  } finally {
    await publicContext.dispose();
  }

  const finalPaymentCount = await getPaymentCount(rejectedInvoice.id);
  expect(finalPaymentCount).toBe(initialPaymentCount);

  const invoiceState = await getInvoicePaymentState(rejectedInvoice.id);
  expect(invoiceState?.status).toBe('ISSUED');
});
