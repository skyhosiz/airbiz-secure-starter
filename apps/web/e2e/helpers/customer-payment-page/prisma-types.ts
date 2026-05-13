// RTE: Minimal Prisma client shape for customer payment page E2E fixtures.
// Boundary: type-only test fixture contract; no runtime behavior.
import type { InvoiceStatus, PaymentRecord } from './types';

type IdInWhere = { id: { in: string[] } };

export type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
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
    updateMany(args: { where: IdInWhere; data: { isActive: false } }): Promise<unknown>;
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
  };
  customer: {
    create(args: { data: { branchId: string; fullName: string; phone: string; notes: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
  };
  serviceLocation: {
    create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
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
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
  };
  invoice: {
    create(args: {
      data: { jobId: string; invoiceNumber: string; status: InvoiceStatus; subtotal: number; taxAmount: number; total: number; issuedAt: Date; dueAt: Date };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
    update(args: { where: { id: string }; data: { publicPaymentTokenExpiresAt?: Date }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: { where: IdInWhere }): Promise<unknown>;
  };
  payment: {
    findFirst(args: { where: { invoiceId: string }; orderBy: { createdAt: 'desc' }; select: { id: true; invoiceId: true; status: true } }): Promise<PaymentRecord | null>;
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
