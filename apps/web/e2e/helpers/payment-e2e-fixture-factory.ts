// RTE: Shared primitives for invoice/payment E2E fixture setup and cleanup.
// Boundary: test fixture plumbing only; does not alter app auth, API, storage, or payment behavior.
import { randomBytes } from 'node:crypto';
import { getApiURL } from './auth';
import {
  assertAllowedDirtyPaths,
  assertApiReachable,
  assertWebReachable,
  getGitStatusPaths,
  getRepoRoot,
  requireLocalDatabaseUrl,
} from './safety-gate';
import { hashPassword, type LoginCredentials } from './self-contained-fixtures';

export type PaymentFixtureUserRole = 'OWNER' | 'ADMIN' | 'ACCOUNTANT' | 'DISPATCHER' | 'TECHNICIAN';
export type PaymentFixtureInvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID' | 'OVERDUE';
export type PaymentFixturePaymentStatus = 'PENDING_VERIFICATION' | 'VERIFIED' | 'REJECTED';
export type PaymentFixturePaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

export type PaymentFixtureIds = {
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdJobIds: string[];
  createdInvoiceIds: string[];
  createdPaymentIds: string[];
  createdPaymentIntentIds?: string[];
};

export type PaymentFixturePrismaClientLike = {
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
        role: PaymentFixtureUserRole;
        isActive: boolean;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  customer: {
    create(args: {
      data: { branchId: string; fullName: string; phone: string; notes?: string };
      select: { id: true };
    }): Promise<{ id: string }>;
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
        problemSummary?: string;
        technicianNotes?: string;
        internalCost?: number;
        customerPrice?: number;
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
        status: PaymentFixtureInvoiceStatus;
        subtotal: number;
        taxAmount: number;
        total: number;
        issuedAt: Date;
        dueAt?: Date;
      };
      select: { id: true; invoiceNumber: true; jobId?: true };
    }): Promise<{ id: string; invoiceNumber: string; jobId?: string }>;
    findUnique(args: {
      where: { id: string };
      select: {
        id?: true;
        status?: true;
        payments?: {
          orderBy: { createdAt: 'desc' };
          take: 1;
          select: { id: true; status: true; invoiceId: true };
        };
      };
    }): Promise<unknown>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  payment: {
    findMany?(args: { where: { invoiceId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
    create(args: {
      data: {
        invoiceId: string;
        method: string;
        status: PaymentFixturePaymentStatus | string;
        amount: number;
        reference: string;
        slipObjectKey?: string;
        submittedAt: Date;
        paidAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    findFirst?(args: {
      where: { invoiceId: string };
      select: { id: true; slipObjectKey: true; status: true };
      orderBy: { createdAt: 'desc' };
    }): Promise<{ id: string; slipObjectKey: string | null; status: string } | null>;
    findUnique?(args: { where: { id: string }; select: { status: true } }): Promise<{ status: PaymentFixturePaymentStatus } | null>;
    deleteMany(args: { where: { id?: { in: string[] }; invoiceId?: { in: string[] } } }): Promise<unknown>;
  };
  paymentIntent?: {
    create(args: {
      data: {
        branchId: string;
        invoiceId: string;
        expectedAmount: number;
        currency: 'THB';
        status: PaymentFixturePaymentIntentStatus;
        reference: string;
        expiresAt: Date;
      };
      select: { id: true };
    }): Promise<{ id: string }>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
  };
  auditLog?: {
    deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown>;
  };
  jobPhoto?: {
    deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown>;
  };
  notificationEvent?: {
    deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown>;
  };
  $transaction<T>(callback: (transaction: PaymentFixturePrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};

export type InvoiceWorkOrderFixture = {
  branchId: string;
  invoiceId: string;
  invoiceNumber: string;
  jobId: string;
};

type CreateInvoiceWorkOrderOptions = {
  customerFullName: string;
  customerPhone?: string;
  customerNotes?: string;
  serviceLocationLabel: string;
  serviceLocationAddressLine1: string;
  serviceType: string;
  scheduledStart: Date;
  problemSummary?: string;
  technicianNotes?: string;
  internalCost?: number;
  customerPrice?: number;
  invoiceNumber: string;
  invoiceStatus: PaymentFixtureInvoiceStatus;
  subtotal: number;
  taxAmount: number;
  total: number;
  issuedAt: Date;
  dueAt?: Date;
  selectJobId?: boolean;
};

type CleanupOptions = {
  deleteAuditLogs?: boolean;
  deleteJobPhotos?: boolean;
  deleteNotificationEvents?: boolean;
  deletePaymentIntents?: boolean;
  includePaymentsByInvoice?: boolean;
  paymentDeleteMode?: 'ids' | 'invoiceIds';
};

function randomThaiPhone() {
  return `08${Math.floor(10000000 + Math.random() * 90000000)}`;
}

export function randomInvoiceUiPhone() {
  return `080${randomBytes(4).toString('hex').slice(0, 7)}`;
}

export function futureDate(offsetMs: number) {
  return new Date(Date.now() + offsetMs);
}

export async function assertPaymentFixtureSafetyGate(
  allowedDirtyPaths: ReadonlySet<string>,
  options?: { apiUnreachableBlocker?: string; webUnreachableBlocker?: string; webURL?: string },
) {
  const repoRoot = getRepoRoot();
  const disallowedPaths = assertAllowedDirtyPaths(getGitStatusPaths(repoRoot), allowedDirtyPaths);

  if (disallowedPaths.length > 0) {
    return `git-status-blocked: ${disallowedPaths.join(', ')}`;
  }

  const databaseBlocker = requireLocalDatabaseUrl(process.env.DATABASE_URL, process.env.NODE_ENV);

  if (databaseBlocker) {
    return databaseBlocker;
  }

  if (!(await assertApiReachable(getApiURL()))) {
    return options?.apiUnreachableBlocker ?? 'api-health-unreachable';
  }

  if (!(await assertWebReachable(options?.webURL ?? process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'))) {
    return options?.webUnreachableBlocker ?? 'web-health-unreachable';
  }

  return null;
}

export async function createPaymentFixtureUser(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  branchId: string,
  role: PaymentFixtureUserRole,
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
  ids.createdUserIds.push(user.id);

  return user;
}

export async function createInvoiceWorkOrderFixture(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  branchId: string,
  options: CreateInvoiceWorkOrderOptions,
): Promise<InvoiceWorkOrderFixture> {
  const customer = await prisma.customer.create({
    data: {
      branchId,
      fullName: options.customerFullName,
      phone: options.customerPhone ?? randomThaiPhone(),
      ...(options.customerNotes ? { notes: options.customerNotes } : {}),
    },
    select: { id: true },
  });
  ids.createdCustomerIds.push(customer.id);

  const serviceLocation = await prisma.serviceLocation.create({
    data: {
      customerId: customer.id,
      label: options.serviceLocationLabel,
      addressLine1: options.serviceLocationAddressLine1,
    },
    select: { id: true },
  });
  ids.createdServiceLocationIds.push(serviceLocation.id);

  const job = await prisma.job.create({
    data: {
      branchId,
      customerId: customer.id,
      serviceLocationId: serviceLocation.id,
      serviceType: options.serviceType,
      scheduledStart: options.scheduledStart,
      ...(options.problemSummary ? { problemSummary: options.problemSummary } : {}),
      ...(options.technicianNotes ? { technicianNotes: options.technicianNotes } : {}),
      ...(options.internalCost !== undefined ? { internalCost: options.internalCost } : {}),
      ...(options.customerPrice !== undefined ? { customerPrice: options.customerPrice } : {}),
    },
    select: { id: true },
  });
  ids.createdJobIds.push(job.id);

  const invoice = await prisma.invoice.create({
    data: {
      jobId: job.id,
      invoiceNumber: options.invoiceNumber,
      status: options.invoiceStatus,
      subtotal: options.subtotal,
      taxAmount: options.taxAmount,
      total: options.total,
      issuedAt: options.issuedAt,
      ...(options.dueAt ? { dueAt: options.dueAt } : {}),
    },
    select: options.selectJobId ? { id: true, invoiceNumber: true, jobId: true } : { id: true, invoiceNumber: true },
  });
  ids.createdInvoiceIds.push(invoice.id);

  return {
    branchId,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    jobId: invoice.jobId ?? job.id,
  };
}

export async function deleteCreatedPaymentFixtureRows(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  options: CleanupOptions = {},
) {
  if (options.deleteAuditLogs && prisma.auditLog) {
    const createdEntityIds = [
      ...ids.createdBranchIds,
      ...ids.createdUserIds,
      ...ids.createdCustomerIds,
      ...ids.createdServiceLocationIds,
      ...ids.createdJobIds,
      ...ids.createdInvoiceIds,
      ...ids.createdPaymentIds,
      ...(ids.createdPaymentIntentIds ?? []),
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: ids.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
  }

  if (options.deleteNotificationEvents && prisma.notificationEvent) {
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: ids.createdBranchIds } } });
  }

  if (options.deleteJobPhotos && prisma.jobPhoto) {
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: ids.createdJobIds } } });
  }

  if (options.deletePaymentIntents && prisma.paymentIntent) {
    await prisma.paymentIntent.deleteMany({ where: { id: { in: ids.createdPaymentIntentIds ?? [] } } });
  }

  if (options.paymentDeleteMode === 'invoiceIds') {
    await prisma.payment.deleteMany({ where: { invoiceId: { in: ids.createdInvoiceIds } } });
  } else {
    const discoveredPayments =
      options.includePaymentsByInvoice && prisma.payment.findMany
        ? await prisma.payment.findMany({ where: { invoiceId: { in: ids.createdInvoiceIds } }, select: { id: true } })
        : [];
    const paymentIds = Array.from(new Set([...ids.createdPaymentIds, ...discoveredPayments.map((payment) => payment.id)]));
    await prisma.payment.deleteMany({ where: { id: { in: paymentIds } } });
  }

  await prisma.invoice.deleteMany({ where: { id: { in: ids.createdInvoiceIds } } });
  await prisma.job.deleteMany({ where: { id: { in: ids.createdJobIds } } });
  await prisma.serviceLocation.deleteMany({ where: { id: { in: ids.createdServiceLocationIds } } });
  await prisma.customer.deleteMany({ where: { id: { in: ids.createdCustomerIds } } });
  await prisma.user.deleteMany({ where: { id: { in: ids.createdUserIds } } });
  await prisma.branch.deleteMany({ where: { id: { in: ids.createdBranchIds } } });
}
