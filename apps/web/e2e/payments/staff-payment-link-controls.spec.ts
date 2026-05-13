// RTE: Verifies staff invoice payment-link controls for customer public payment links.
// Boundary: Staff UI proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, or bank integrations.
import { expect, request as playwrightRequest, test } from '@playwright/test';
import { authenticateApiRequest, authenticateBrowserContext, getApiURL } from '../helpers/auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from '../helpers/safety-gate';
import { createPrismaClient, hashPassword, type LoginCredentials, uniqueSuffix } from '../helpers/self-contained-fixtures';
import { publicPathFromPaymentLink } from '../helpers/payment-fixtures';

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
  'apps/web/e2e/helpers/payment-fixtures.ts',
  'apps/web/e2e/customer-payment-link-api.spec.ts',
  'apps/web/e2e/customer-payment-page.spec.ts',
  'apps/web/e2e/invoices-api-auth.spec.ts',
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

type UserRole = 'OWNER' | 'TECHNICIAN';
type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';

type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  invoice: InvoiceFixture | null;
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
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  paymentIntent: {
    updateMany(args: {
      where: { invoiceId: string; status: 'ACTIVE' };
      data: { expiresAt: Date };
    }): Promise<unknown>;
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
  ownerCredentials: null,
  technicianCredentials: null,
  invoice: null,
  createdBranchIds: [],
  createdUserIds: [],
  createdCustomerIds: [],
  createdServiceLocationIds: [],
  createdJobIds: [],
  createdInvoiceIds: [],
};

function setSetupBlocker(reason: string) {
  setupState.blocker = reason;
  console.warn(`[staff-payment-link-controls] skipped: ${reason}`);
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

function buildCredentials(prefix: string, suffix: string): LoginCredentials {
  return {
    email: `${prefix}-${suffix}@example.com`,
    password: `StaffPaymentLink-${suffix}-Aa1!`,
  };
}

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Staff Payment Link`,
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

async function createInvoiceFixture(prisma: PrismaClientLike, branchId: string, suffix: string) {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `E2E Staff Link Customer ${suffix}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `internal notes must not render ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Staff link safe location ${suffix}`,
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
      serviceType: `Aircon cleaning staff link ${suffix}`,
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
      invoiceNumber: `INV-STAFF-LINK-${suffix}`.toUpperCase().slice(0, 64),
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
  const branchId = `staff-pay-link-${suffix}`;
  const ownerCredentials = buildCredentials('owner-staff-pay-link', suffix);
  const technicianCredentials = buildCredentials('technician-staff-pay-link', suffix);
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.$transaction(async (transaction) => {
      const branch = await transaction.branch.create({
        data: { id: branchId, name: `Airbiz Staff Pay Link ${suffix}` },
        select: { id: true },
      });
      setupState.createdBranchIds.push(branch.id);

      await createUserFixture(transaction, branch.id, 'OWNER', ownerCredentials);
      await createUserFixture(transaction, branch.id, 'TECHNICIAN', technicianCredentials);

      setupState.invoice = await createInvoiceFixture(transaction, branch.id, suffix);
      setupState.ownerCredentials = ownerCredentials;
      setupState.technicianCredentials = technicianCredentials;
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

async function expireActivePaymentIntentWindow(invoiceId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    await prisma.paymentIntent.updateMany({
      where: { invoiceId, status: 'ACTIVE' },
      data: { expiresAt: new Date(Date.now() - 60_000) },
    });
  } finally {
    await prisma.$disconnect();
  }
}

function getFixturesOrSkip() {
  test.skip(Boolean(setupState.blocker), setupState.blocker ?? 'staff payment link controls fixture setup blocked');
  expect(setupState.ownerCredentials, 'owner credentials should be created').toBeTruthy();
  expect(setupState.technicianCredentials, 'technician credentials should be created').toBeTruthy();
  expect(setupState.invoice, 'invoice fixture should be created').toBeTruthy();

  return {
    ownerCredentials: setupState.ownerCredentials as LoginCredentials,
    technicianCredentials: setupState.technicianCredentials as LoginCredentials,
    invoice: setupState.invoice as InvoiceFixture,
  };
}

async function expectNoUnsafeStaffText(pageText: string, branchId: string) {
  const forbiddenMarkers = [
    'publicPaymentTokenHash',
    'tokenHash',
    'slipObjectKey',
    'raw path',
    'storage path',
    'internal audit',
    'session',
    'cookie',
  ];

  for (const marker of forbiddenMarkers) {
    expect(pageText.includes(marker), `staff payment-link UI must not render ${marker}`).toBeFalsy();
  }

  expect(pageText.includes(branchId), 'staff payment-link UI must not render branch id value').toBeFalsy();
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

test('authorized staff can generate a customer payment link and open the public page without staff login', async ({ page, context, request }) => {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);

  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('ยังไม่มีลิงก์');
  await expect(page.getByTestId('staff-payment-link-copy')).toBeHidden();

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('เปิดใช้งาน');
  await expect(page.getByTestId('staff-payment-link-url')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-copy')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว',
  );

  const linkValue = await page.getByTestId('staff-payment-link-url').inputValue();
  const publicPath = publicPathFromPaymentLink(linkValue);
  expect(publicPath.startsWith('/pay/')).toBeTruthy();

  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-page')).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: invoice.invoiceNumber })).toBeVisible();
  } finally {
    await publicContext.close();
  }

  const pageText = (await page.locator('body').innerText()) ?? '';
  await expectNoUnsafeStaffText(pageText, invoice.branchId);
});

test('metadata reload does not reveal the plaintext tokenized payment URL', async ({ page, context, request }) => {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  const freshLink = await page.getByTestId('staff-payment-link-url').inputValue();
  const freshPath = publicPathFromPaymentLink(freshLink);

  await page.reload();
  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('เปิดใช้งาน');
  await expect(page.getByTestId('staff-payment-link-metadata-only')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-url')).toBeHidden();
  await expect(page.getByTestId('staff-payment-link-copy')).toBeHidden();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');

  const pageText = (await page.locator('body').innerText()) ?? '';
  expect(pageText.includes(freshPath)).toBeFalsy();
  await expectNoUnsafeStaffText(pageText, invoice.branchId);
});

test('expired payment intent shows expired staff wording without implying payment failure', async ({ page, context, request }) => {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);
  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');

  await expireActivePaymentIntentWindow(invoice.invoiceId);
  await page.reload();

  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('EXPIRED');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'ช่วงเวลาที่คาดว่าจะชำระหมดอายุ ไม่ได้แปลว่าชำระล้มเหลว',
  );
});

test('staff can revoke the payment link and the public page shows safe invalid state', async ({ page, context, request }) => {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  const linkValue = await page.getByTestId('staff-payment-link-url').inputValue();
  const publicPath = publicPathFromPaymentLink(linkValue);

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-revoke').click();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('ยกเลิกแล้ว');
  await expect(page.getByTestId('staff-payment-link-url')).toBeHidden();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('CANCELLED');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'ลิงก์/คำขอชำระเงินถูกยกเลิก ไม่ใช่การปฏิเสธสลิป',
  );

  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-invalid')).toBeVisible();
  } finally {
    await publicContext.close();
  }
});

test('public and disallowed users cannot call staff payment-link APIs', async ({ request }) => {
  const { technicianCredentials, invoice } = getFixturesOrSkip();
  const apiURL = getApiURL();

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicGenerateResponse = await publicContext.post(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link`);
    expect(publicGenerateResponse.status()).toBe(401);

    const publicRevokeResponse = await publicContext.patch(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link/revoke`);
    expect(publicRevokeResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }

  await authenticateApiRequest(request, technicianCredentials);
  const technicianGenerateResponse = await request.post(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link`);
  expect(technicianGenerateResponse.status()).toBe(403);

  const technicianRevokeResponse = await request.patch(`${apiURL}/invoices/${invoice.invoiceId}/public-payment-link/revoke`);
  expect(technicianRevokeResponse.status()).toBe(403);
});
