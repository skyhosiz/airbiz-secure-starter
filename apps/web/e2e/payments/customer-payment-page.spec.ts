// RTE: Verifies the customer-facing public invoice payment page and slip upload flow.
// Boundary: Public page proof only; does not add staff UI, public slip viewing, OCR, LINE, bank APIs, or auto-paid behavior.
import { expect, test, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../helpers/safety-gate';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from '../helpers/self-contained-fixtures';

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
  'apps/web/app/pay/',
  'apps/web/app/pay',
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
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/payments',
  'apps/web/e2e/payments/customer-payment-page.spec.ts',
  'apps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'ps/web/e2e/payments/customer-payment-page.spec.ts',
  'ps/web/e2e/payments/payment-slip-storage-hardening.spec.ts',
  'ps/web/e2e/payments/staff-payment-link-controls.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);
const OVERSIZED_SLIP_BYTES = 5 * 1024 * 1024 + 1;

type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

type InvoiceFixture = {
  id: string;
  invoiceNumber: string;
  token: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  branchId: string | null;
  ownerCredentials: LoginCredentials | null;
  primaryInvoice: InvoiceFixture | null;
  validationInvoice: InvoiceFixture | null;
  expiredToken: string | null;
  revokedToken: string | null;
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
        role: 'OWNER';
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
    update(args: {
      where: { id: string };
      data: { publicPaymentTokenExpiresAt?: Date };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    findFirst(args: {
      where: { invoiceId: string };
      orderBy: { createdAt: 'desc' };
      select: { id: true; invoiceId: true; status: true };
    }): Promise<{ id: string; invoiceId: string; status: string } | null>;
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

type PublicPaymentLinkResponse = {
  token: string;
};

type StaffInvoiceResponse = {
  status: InvoiceStatus;
};

const setupState: SetupState = {
  blocker: null,
  cleanup: 'not-run',
  branchId: null,
  ownerCredentials: null,
  primaryInvoice: null,
  validationInvoice: null,
  expiredToken: null,
  revokedToken: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[customer-payment-page] skipped: ${reason}`);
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

  if (!(await assertWebReachable(process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'))) {
    return 'web-health-unreachable';
  }

  return null;
}

function buildOwnerCredentials(suffix: string): LoginCredentials {
  return {
    email: `owner-customer-pay-page-${suffix}@example.com`,
    password: `CustomerPayPage-${suffix}-Aa1!`,
  };
}

async function createOwner(prisma: PrismaClientLike, branchId: string, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: 'E2E Owner Customer Payment Page',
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
      fullName: `E2E Public Customer ${label} ${suffix}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `internal notes must not render ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Public safe service location ${label}`,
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
      serviceType: `Aircon cleaning public page ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: `internal problem summary must not render ${suffix}`,
      technicianNotes: `private technician notes must not render ${suffix}`,
      internalCost: 111,
      customerPrice: 222,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-PAY-PAGE-${label}-${suffix}`.toUpperCase().slice(0, 64),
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

async function generatePublicPaymentToken(request: APIRequestContext, invoiceId: string) {
  const response = await request.post(`${getApiURL()}/invoices/${invoiceId}/public-payment-link`);
  expect(response.status()).toBe(201);
  const body = (await response.json()) as PublicPaymentLinkResponse;
  expect(body.token).toBeTruthy();

  return body.token;
}

async function createFixtures(request: APIRequestContext) {
  const suffix = uniqueSuffix();
  const branchId = `customer-pay-page-${suffix}`;
  const ownerCredentials = buildOwnerCredentials(suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const fixtures = await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Airbiz Public Pay ${suffix}` },
        select: { id: true },
      });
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
    setupState.primaryInvoice = {
      ...fixtures.primaryInvoice,
      token: await generatePublicPaymentToken(request, fixtures.primaryInvoice.id),
    };
    setupState.validationInvoice = {
      ...fixtures.validationInvoice,
      token: await generatePublicPaymentToken(request, fixtures.validationInvoice.id),
    };
    setupState.expiredToken = await generatePublicPaymentToken(request, fixtures.expiredInvoice.id);
    setupState.revokedToken = await generatePublicPaymentToken(request, fixtures.revokedInvoice.id);

    await prisma.invoice.update({
      where: { id: fixtures.expiredInvoice.id },
      data: { publicPaymentTokenExpiresAt: new Date(Date.now() - 60 * 1000) },
      select: { id: true },
    });
    const revokeResponse = await request.patch(`${getApiURL()}/invoices/${fixtures.revokedInvoice.id}/public-payment-link/revoke`);
    expect(revokeResponse.status()).toBe(200);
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
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment page fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.primaryInvoice, 'primary invoice should be created').toBeTruthy();
  expect(setupState.validationInvoice, 'validation invoice should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    primaryInvoice: setupState.primaryInvoice as InvoiceFixture,
    validationInvoice: setupState.validationInvoice as InvoiceFixture,
    expiredToken: setupState.expiredToken as string,
    revokedToken: setupState.revokedToken as string,
  };
}

async function findLatestPayment(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.payment.findFirst({
      where: { invoiceId },
      orderBy: { createdAt: 'desc' },
      select: { id: true, invoiceId: true, status: true },
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function expectNoUnsafeRenderedText(pageText: string, branchId: string | null) {
  const forbiddenMarkers = [
    'branchId',
    'slipObjectKey',
    'payment-slips',
    'storage path',
    'raw path',
    'staff controls',
    'internal notes',
    'internal problem summary',
    'private technician notes',
    'technicianNotes',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `public page must not render ${marker}`).toBeFalsy();
  }

  if (branchId) {
    expect(pageText.includes(branchId), 'public page must not render branch id value').toBeFalsy();
  }
}

test.beforeAll(async ({ request }) => {
  const blocker = await assertFixtureSafetyGate();

  if (blocker) {
    setSetupBlocker(blocker);
    return;
  }

  await createFixtures(request);
});

test.afterAll(async () => {
  if (!setupState.blocker) {
    await cleanupFixtures();
  }
});

test('public payment page loads by valid token without staff login and renders safe invoice data', async ({ page }) => {
  const { primaryInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${primaryInvoice.token}`);

  await expect(page).not.toHaveURL(/\/login/);
  await expect(page.getByTestId('public-payment-page')).toBeVisible();
  await expect(page.getByRole('heading', { name: primaryInvoice.invoiceNumber })).toBeVisible();
  await expect(page.getByTestId('public-invoice-summary')).toContainText(primaryInvoice.invoiceNumber);
  await expect(page.getByTestId('public-invoice-summary')).toContainText('1,070.00');
  await expect(page.getByTestId('public-thai-payment-instructions')).toContainText('คำแนะนำการชำระเงิน');
  await expect(page.getByTestId('public-payment-status')).toContainText('รอส่งหลักฐานการชำระเงิน');
  await expect(page.getByTestId('public-payment-reference')).toBeVisible();
  await expect(page.getByTestId('public-payment-reference-note')).toContainText('เลขอ้างอิงนี้ใช้สำหรับติดตามรายการเท่านั้น');
  await expect(page.getByText(/E2E Public Customer A/)).toBeVisible();
  await expect(page.getByText(/Aircon cleaning public page A/)).toBeVisible();
  await expect(page.getByText(/Public safe service location A/)).toBeVisible();

  const pageText = (await page.locator('body').innerText()) ?? '';
  await expectNoUnsafeRenderedText(pageText, setupState.branchId);
});

test('invalid expired and revoked tokens show safe invalid-link state', async ({ page }) => {
  const { expiredToken, revokedToken } = getFixturesOrSkip();

  for (const token of ['not-a-real-token', expiredToken, revokedToken]) {
    await page.goto(`/pay/${token}`);
    await expect(page).not.toHaveURL(/\/login/);
    await expect(page.getByTestId('public-payment-invalid')).toBeVisible();
    await expect(page.getByTestId('public-payment-invalid')).toContainText('ลิงก์ชำระเงินไม่พร้อมใช้งาน');
    const pageText = (await page.locator('body').innerText()) ?? '';
    await expectNoUnsafeRenderedText(pageText, setupState.branchId);
  }
});

test('customer can upload a valid slip from the public page and staff verification remains required', async ({ page, request }) => {
  const { ownerCredentials, primaryInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${primaryInvoice.token}`);
  await page.getByTestId('public-slip-file-input').setInputFiles({
    name: 'public-payment-slip.png',
    mimeType: 'image/png',
    buffer: ONE_PIXEL_PNG,
  });
  await page.getByTestId('public-slip-submit').click();

  await expect(page.getByTestId('public-slip-success')).toContainText('รอเจ้าหน้าที่ตรวจสอบ');
  await expect(page.getByTestId('public-slip-success')).not.toContainText('ชำระแล้ว');

  const payment = await findLatestPayment(primaryInvoice.id);
  expect(payment, 'public page upload should create payment evidence').toBeTruthy();
  expect(payment!.status).toBe('PENDING_VERIFICATION');

  await authenticateApiRequest(request, ownerCredentials);
  const detailResponse = await request.get(`${getApiURL()}/invoices/${primaryInvoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
  expect(staffInvoice.status).toBe('ISSUED');

  const verifyResponse = await request.patch(`${getApiURL()}/invoices/${primaryInvoice.id}/payments/${payment!.id}/verify`);
  expect(verifyResponse.status()).toBe(200);

  const paidDetailResponse = await request.get(`${getApiURL()}/invoices/${primaryInvoice.id}`);
  expect(paidDetailResponse.status()).toBe(200);
  const paidInvoice = (await paidDetailResponse.json()) as StaffInvoiceResponse;
  expect(paidInvoice.status).toBe('PAID');
});

test('public page rejects unsupported and oversized slip files before upload', async ({ page }) => {
  const { validationInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${validationInvoice.token}`);
  await page.getByTestId('public-slip-file-input').setInputFiles({
    name: 'not-a-slip.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });
  await page.getByTestId('public-slip-submit').click();
  await expect(page.getByTestId('public-slip-error')).toContainText('รองรับเฉพาะไฟล์รูปภาพ');

  await page.getByTestId('public-slip-file-input').setInputFiles({
    name: 'oversized-slip.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
  });
  await page.getByTestId('public-slip-submit').click();
  await expect(page.getByTestId('public-slip-error')).toContainText('ไม่เกิน 5 MB');

  const payment = await findLatestPayment(validationInvoice.id);
  expect(payment).toBeNull();
});
