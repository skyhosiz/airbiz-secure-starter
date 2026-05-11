// RTE: Verifies the full customer payment portal happy path from staff link generation to staff verification.
// Boundary: E2E proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, bank APIs, or storage migration.
import { expect, test } from '@playwright/test';
import { authenticateApiRequest, authenticateBrowserContext, getApiURL } from './helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './helpers/safety-gate';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from './helpers/self-contained-fixtures';

test.describe.configure({ mode: 'serial' });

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
  'apps/web/e2e/pending-payment-review-queue.spec.ts',
  'apps/web/e2e/payment-intent-foundation.spec.ts',
  'apps/web/e2e/payment-slip-storage-hardening.spec.ts',
  'apps/web/e2e/customer-payment-happy-path.spec.ts',
  'apps/web/e2e/staff-payment-link-controls.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
  'docs/payments/payment-trust-reconciliation-roadmap.md',
  'docs/staging-deployment-plan.md',
  'docs/status/current-status.md',
  'docs/status/work-log.md',
]);

const ONE_PIXEL_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=',
  'base64',
);

type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';

type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  invoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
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
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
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

type StaffInvoiceResponse = {
  status: InvoiceStatus;
};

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
    email: `owner-customer-pay-happy-${suffix}@example.com`,
    password: `CustomerPayHappy-${suffix}-Aa1!`,
  };
}

async function createOwner(prisma: PrismaClientLike, branchId: string, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: 'E2E Owner Customer Payment Happy Path',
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

async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `E2E Happy Path Customer ${suffix}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `internal notes must not render ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Happy path safe location ${suffix}`,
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
      serviceType: `Aircon cleaning happy path ${suffix}`,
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
      invoiceNumber: `INV-HAPPY-PATH-${suffix}`.toUpperCase().slice(0, 64),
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
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'customer payment happy path fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.invoice, 'invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    invoice: setupState.invoice as InvoiceFixture,
  };
}

function publicPathFromPaymentLink(linkValue: string) {
  if (linkValue.startsWith('/')) {
    return linkValue;
  }

  return new URL(linkValue).pathname;
}

async function findInvoicePaymentState(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    return await prisma.invoice.findUnique({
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
    });
  } finally {
    await prisma.$disconnect();
  }
}

async function expectNoUnsafePublicText(pageText: string, branchId: string) {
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

test('staff creates payment link, customer uploads slip, and staff verification is required before paid', async ({
  page,
  context,
  browser,
  request,
}) => {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);

  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  await expect(page.getByTestId('staff-payment-link-url')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-metadata')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว',
  );

  const freshPaymentLink = await page.getByTestId('staff-payment-link-url').inputValue();
  const publicPath = publicPathFromPaymentLink(freshPaymentLink);
  expect(publicPath.startsWith('/pay/')).toBeTruthy();

  const publicContext = await browser.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-page')).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: invoice.invoiceNumber })).toBeVisible();
    await expect(publicPage.getByTestId('public-payment-reference')).toBeVisible();
    await expect(publicPage.getByTestId('public-payment-reference-note')).toContainText(
      'เลขอ้างอิงนี้ใช้สำหรับติดตามรายการเท่านั้น',
    );
    await expect(publicPage.locator('body')).not.toContainText('Dashboard');
    await expect(publicPage.locator('body')).not.toContainText('Invoices');
    await expectNoUnsafePublicText((await publicPage.locator('body').innerText()) ?? '', invoice.branchId);

    await publicPage.getByTestId('public-slip-file-input').setInputFiles({
      name: 'customer-payment-happy-path-slip.png',
      mimeType: 'image/png',
      buffer: ONE_PIXEL_PNG,
    });
    await publicPage.getByTestId('public-slip-submit').click();
    await expect(publicPage.getByTestId('public-slip-success')).toContainText('รอเจ้าหน้าที่ตรวจสอบ');
    await expect(publicPage.getByTestId('public-slip-success')).not.toContainText('ชำระแล้ว');

    const stateAfterUpload = await findInvoicePaymentState(invoice.invoiceId);
    expect(stateAfterUpload, 'invoice should remain available after public upload').toBeTruthy();
    expect(stateAfterUpload!.status).toBe('ISSUED');
    expect(stateAfterUpload!.payments).toHaveLength(1);
    expect(stateAfterUpload!.payments[0].invoiceId).toBe(invoice.invoiceId);
    expect(stateAfterUpload!.payments[0].status).toBe('PENDING_VERIFICATION');
    setupState.createdPaymentIds.push(stateAfterUpload!.payments[0].id);

    await page.goto(`/invoices/${invoice.invoiceId}`);
    await expect(page.getByTestId('invoice-slip-view')).toBeVisible();
    await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
    await expect(page.getByText('PENDING_VERIFICATION')).toBeVisible();

    await page.getByTestId('invoice-payment-verify').click();
    const invoiceSummary = page.locator('section.card').filter({ has: page.getByRole('heading', { name: 'Invoice summary' }) });
    await expect(invoiceSummary.locator('dd').filter({ hasText: /^PAID$/ })).toBeVisible();

    const detailResponse = await request.get(`${getApiURL()}/invoices/${invoice.invoiceId}`);
    expect(detailResponse.status()).toBe(200);
    const staffInvoice = (await detailResponse.json()) as StaffInvoiceResponse;
    expect(staffInvoice.status).toBe('PAID');
  } finally {
    await publicContext.close();
  }
});
