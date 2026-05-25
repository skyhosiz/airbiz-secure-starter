// RTE: Minimal Prisma client shape for payment notification outbox E2E fixtures.
// Boundary: type-only test fixture contract; no runtime behavior.
import type {
  InvoiceStatus,
  NotificationEventRecord,
  NotificationEventStatus,
  NotificationEventType,
  PaymentMethod,
  PaymentStatus,
  UserRole,
} from './types';

type IdInWhere = { id: { in: string[] } };
type DeleteManyArgs = { where: unknown };
type DeleteDelegate = { deleteMany(args: DeleteManyArgs): Promise<unknown> };

export type PrismaClientLike = {
  branch: DeleteDelegate & {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
  };
  user: DeleteDelegate & {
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
    updateMany(args: { where: IdInWhere; data: { isActive: false } }): Promise<unknown>;
  };
  customer: DeleteDelegate & {
    create(args: { data: { branchId: string; fullName: string; phone: string; notes: string }; select: { id: true } }): Promise<{ id: string }>;
  };
  serviceLocation: DeleteDelegate & {
    create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>;
  };
  job: DeleteDelegate & {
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
  };
  invoice: DeleteDelegate & {
    create(args: {
      data: { jobId: string; invoiceNumber: string; status: InvoiceStatus; subtotal: number; taxAmount: number; total: number; issuedAt: Date; dueAt: Date };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
    findUnique(args: {
      where: { id: string };
      select: { status: true; payments: { orderBy: { createdAt: 'desc' }; take: 1; select: { id: true; status: true; invoiceId: true } } };
    }): Promise<{ status: InvoiceStatus; payments: Array<{ id: string; status: PaymentStatus; invoiceId: string }> } | null>;
  };
  payment: DeleteDelegate & {
    create(args: {
      data: { invoiceId: string; method: PaymentMethod; status: PaymentStatus; amount: number; reference: string; slipObjectKey: string; submittedAt: Date; paidAt: Date };
      select: { id: true };
    }): Promise<{ id: string }>;
  };
  paymentIntent: DeleteDelegate;
  notificationEvent: DeleteDelegate & {
    findMany(args: {
      where: Partial<{ branchId: string; type: NotificationEventType; entityType: string; entityId: string; status: NotificationEventStatus }>;
      orderBy: { createdAt: 'desc' };
      select: { id: true; branchId: true; type: true; entityType: true; entityId: true; status: true; dedupeKey: true; payloadJson: true; createdByUserId: true };
    }): Promise<NotificationEventRecord[]>;
  };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $queryRawUnsafe<T = unknown>(query: string, ...values: unknown[]): Promise<T>;
  $disconnect(): Promise<void>;
};
