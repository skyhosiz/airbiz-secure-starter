// RTE: Verifies the staff-only pending payment review queue for uploaded slip evidence.
// Boundary: Staff queue proof only; does not add direct verify/reject actions, public slip viewing, auto-paid behavior, QR, OCR, LINE, or bank integrations.
import { expect, request as playwrightRequest, test, type Page } from '@playwright/test';
import { authenticateBrowserContext, getApiURL } from './helpers/auth';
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

type UserRole = 'OWNER' | 'ACCOUNTANT' | 'TECHNICIAN';
type InvoiceStatus = 'ISSUED' | 'PAID';
type PaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

type InvoiceFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
  paymentId: string;
};

type SetupState = {
  blocker: string | null;
  cleanup: string;
  ownerCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
  branchBAccountantCredentials: LoginCredentials | null;
  branchAInvoice: InvoiceFixture | null;
  branchBInvoice: InvoiceFixture | null;
  duplicateInvoice: InvoiceFixture | null;
  amountMismatchInvoice: InvoiceFixture | null;
  expiredIntentInvoice: InvoiceFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
  createdPaymentIntentIds: string[];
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
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: InvoiceStatus } | null>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    create(args: {
      data: {
        invoiceId: string;
        method: 'PROMPTPAY';
        status: PaymentStatus;
        amount: number;
        reference: string;
        slipObjectKey?: string;
        submittedAt: Date;
        paidAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    findUnique(args: { where: { id: string }; select: { status: true } }): Promise<{ status: PaymentStatus } | null>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  paymentIntent: {
    create(args: {
      data: {
        branchId: string;
        invoiceId: string;
        expectedAmount: number;
        currency: 'THB';
        status: PaymentIntentStatus;
        reference: string;
        expiresAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  notificationEvent: {
    deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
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

  if (!(await assertWebReachable(process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'))) {
    return 'web-unreachable';
  }

  return null;
}

function setSetupBlocker(blocker: string) {
  setupState.blocker = blocker;
}

function getFixturesOrSkip() {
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

async function createUserFixture(prisma: PrismaClientLike, branchId: string, role: UserRole, credentials: LoginCredentials) {
  const user = await prisma.user.create({
    data: {
      branchId,
      fullName: `E2E ${role} Pending Review`,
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
  const paymentIntentExpiresAt = options.paymentIntentExpiresAt ?? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: `Pending Review Customer ${label}`,
      phone: `08${Math.floor(10000000 + Math.random() * 90000000)}`,
      notes: `private pending review notes ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: `Pending Review Site ${label}`,
      addressLine1: `Pending review address ${suffix}`,
    },
    select: { id: true },
  });
  setupState.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: `Aircon cleaning pending review ${label}`,
      scheduledStart: new Date(Date.now() + 24 * 60 * 60 * 1000),
      problemSummary: `internal problem summary ${suffix}`,
      technicianNotes: `private technician notes ${suffix}`,
      internalCost: 500,
      customerPrice: 1070,
    },
    select: { id: true },
  });
  setupState.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: `INV-PENDING-REVIEW-${label}-${suffix}`.slice(0, 64),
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

  const payment = await prisma.payment.create({
    data: {
      invoiceId: invoice.id,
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
        invoiceId: invoice.id,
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
        invoiceId: invoice.id,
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
    invoiceId: invoice.id,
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

      await createUserFixture(transaction, branchA.id, 'OWNER', ownerCredentials);
      await createUserFixture(transaction, branchA.id, 'TECHNICIAN', technicianCredentials);
      await createUserFixture(transaction, branchB.id, 'ACCOUNTANT', branchBAccountantCredentials);

      setupState.branchAInvoice = await createPendingInvoiceFixture(transaction, branchA.id, suffix, 'A');
      setupState.duplicateInvoice = await createPendingInvoiceFixture(transaction, branchA.id, suffix, 'DUPLICATE', {
        duplicatePendingPaymentCount: 1,
      });
      setupState.amountMismatchInvoice = await createPendingInvoiceFixture(transaction, branchA.id, suffix, 'MISMATCH', {
        paymentAmount: 900,
      });
      setupState.expiredIntentInvoice = await createPendingInvoiceFixture(transaction, branchA.id, suffix, 'EXPIRED', {
        paymentIntentStatus: 'EXPIRED',
        paymentIntentExpiresAt: new Date(Date.now() - 60 * 1000),
      });
      setupState.branchBInvoice = await createPendingInvoiceFixture(transaction, branchB.id, suffix, 'B');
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
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: setupState.createdBranchIds } } });
    await prisma.paymentIntent.deleteMany({ where: { id: { in: setupState.createdPaymentIntentIds } } });
    await prisma.payment.deleteMany({ where: { id: { in: setupState.createdPaymentIds } } });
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

async function getInvoiceAndPaymentState(invoiceId: string, paymentId: string) {
  const prisma = createPrismaClient<PrismaClientLike>();

  try {
    const invoice = await prisma.invoice.findUnique({ where: { id: invoiceId }, select: { status: true } });
    const payment = await prisma.payment.findUnique({ where: { id: paymentId }, select: { status: true } });
    return { invoice, payment };
  } finally {
    await prisma.$disconnect();
  }
}

function expectNoUnsafeQueueText(pageText: string, branchId: string) {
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

function getPendingReviewRow(page: Page, invoiceNumber: string) {
  return page.getByTestId('pending-payment-review-row').filter({ hasText: invoiceNumber });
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

test('authorized staff can access pending review queue and sees branch-scoped pending evidence only', async ({ page, context, request }) => {
  const { ownerCredentials, branchAInvoice, branchBInvoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');

  await expect(page.getByTestId('pending-payment-review-page')).toBeVisible();
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await expect(page.getByText(branchBInvoice.invoiceNumber)).toHaveCount(0);
  await expect(branchARow).toContainText('PENDING_VERIFICATION');
  await expect(branchARow.getByTestId('pending-payment-intent-reference')).toBeVisible();
  await expect(branchARow.getByTestId('pending-payment-review-flag')).toHaveCount(0);

  const pageText = (await page.locator('body').innerText()) ?? '';
  expect(pageText).toContain('ต้องให้พนักงานตรวจสอบก่อนใบแจ้งหนี้จะเป็น PAID');
  expectNoUnsafeQueueText(pageText, branchAInvoice.branchId);

  const state = await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId);
  expect(state.invoice?.status).toBe('ISSUED');
  expect(state.payment?.status).toBe('PENDING_VERIFICATION');
});

test('queue surfaces display-only operational flags while payment state remains manual-review first', async ({ page, context, request }) => {
  const { ownerCredentials, duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');

  const duplicateRows = getPendingReviewRow(page, duplicateInvoice.invoiceNumber);
  await expect(duplicateRows).toHaveCount(2);
  await expect(duplicateRows.first().getByTestId('pending-payment-review-flag')).toContainText(
    'มีหลักฐานรอตรวจมากกว่า 1 รายการ',
  );

  const amountMismatchRow = getPendingReviewRow(page, amountMismatchInvoice.invoiceNumber);
  await expect(amountMismatchRow).toHaveCount(1);
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ยอดหลักฐาน');
  await expect(amountMismatchRow.getByTestId('pending-payment-review-flag')).toContainText('ไม่ตรงกับยอดใบแจ้งหนี้');

  const expiredIntentRow = getPendingReviewRow(page, expiredIntentInvoice.invoiceNumber);
  await expect(expiredIntentRow).toHaveCount(1);
  await expect(expiredIntentRow.getByTestId('pending-payment-review-flag')).toContainText(
    'เลขอ้างอิงการชำระเงินไม่พร้อมใช้งานหรือหมดอายุแล้ว',
  );

  for (const invoice of [duplicateInvoice, amountMismatchInvoice, expiredIntentInvoice]) {
    const state = await getInvoiceAndPaymentState(invoice.invoiceId, invoice.paymentId);
    expect(state.invoice?.status).toBe('ISSUED');
    expect(state.payment?.status).toBe('PENDING_VERIFICATION');
  }
});

test('queue links to invoice detail where existing verify/reject controls remain the review path', async ({ page, context, request }) => {
  const { ownerCredentials, branchAInvoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto('/payments/review');
  const branchARow = getPendingReviewRow(page, branchAInvoice.invoiceNumber);
  await expect(branchARow).toHaveCount(1);
  await branchARow.getByTestId('pending-payment-review-link').click();

  await expect(page).toHaveURL(new RegExp(`/invoices/${branchAInvoice.invoiceId}$`));
  await expect(page.getByTestId('invoice-payment-verify')).toBeVisible();
  await expect(page.getByTestId('invoice-payment-reject')).toBeVisible();

  const beforeVerify = await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId);
  expect(beforeVerify.invoice?.status).toBe('ISSUED');
  expect(beforeVerify.payment?.status).toBe('PENDING_VERIFICATION');

  const verifyResponsePromise = page.waitForResponse(
    (response) =>
      response.request().method() === 'PATCH' &&
      response.url().includes(`/invoices/${branchAInvoice.invoiceId}/payments/${branchAInvoice.paymentId}/verify`),
  );
  await page.getByTestId('invoice-payment-verify').click();
  const verifyResponse = await verifyResponsePromise;
  expect(verifyResponse.status()).toBe(200);

  await expect
    .poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).invoice?.status)
    .toBe('PAID');
  await expect
    .poll(async () => (await getInvoiceAndPaymentState(branchAInvoice.invoiceId, branchAInvoice.paymentId)).payment?.status)
    .toBe('VERIFIED');
});

test('public and disallowed users cannot access the pending review queue or protected slip file', async ({ page, context, request }) => {
  const { technicianCredentials, branchBInvoice } = getFixturesOrSkip();

  await page.goto('/payments/review');
  await expect(page).toHaveURL(/\/login\?redirectTo=%2Fpayments%2Freview|\/login\?redirectTo=\/payments\/review/);

  await authenticateBrowserContext(request, context, technicianCredentials);
  await page.goto('/payments/review');
  await expect(page.getByTestId('pending-payment-review-denied')).toBeVisible();
  await expect(page.getByTestId('pending-payment-review-page')).toHaveCount(0);

  const publicContext = await playwrightRequest.newContext();
  try {
    const publicSlipResponse = await publicContext.get(
      `${getApiURL()}/invoices/${branchBInvoice.invoiceId}/payments/${branchBInvoice.paymentId}/slip-file`,
    );
    expect(publicSlipResponse.status()).toBe(401);
  } finally {
    await publicContext.dispose();
  }
});

test('branch-scoped staff cannot see another branch pending payment', async ({ page, context, request }) => {
  const { branchBAccountantCredentials, branchAInvoice, branchBInvoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, branchBAccountantCredentials);
  await page.goto('/payments/review');

  await expect(page.getByTestId('pending-payment-review-page')).toBeVisible();
  const branchBRow = getPendingReviewRow(page, branchBInvoice.invoiceNumber);
  await expect(branchBRow).toHaveCount(1);
  await expect(branchBRow.getByTestId('pending-payment-review-flag')).toHaveCount(0);
  await expect(page.getByText(branchAInvoice.invoiceNumber)).toHaveCount(0);

  const pageText = (await page.locator('body').innerText()) ?? '';
  expectNoUnsafeQueueText(pageText, branchBInvoice.branchId);
});
