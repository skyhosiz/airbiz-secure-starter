import type { InvoiceStatus, UserRole } from './types';

type DeleteByIdsArgs = { where: { id: { in: string[] } } };
type InvoiceTokenData = { publicPaymentTokenExpiresAt?: Date; publicPaymentTokenRevokedAt?: Date | null };

export type PrismaClientLike = {
  branch: {
    create(args: { data: { id: string; name: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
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
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
  };
  customer: {
    create(args: { data: { branchId: string; fullName: string; phone: string; notes: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
  };
  serviceLocation: {
    create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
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
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
  };
  invoice: {
    create(args: {
      data: { jobId: string; invoiceNumber: string; status: InvoiceStatus; subtotal: number; taxAmount: number; total: number; issuedAt: Date; dueAt: Date };
      select: { id: true; invoiceNumber: true };
    }): Promise<{ id: string; invoiceNumber: string }>;
    update(args: { where: { id: string }; data: InvoiceTokenData; select: { id: true } }): Promise<{ id: string }>;
    deleteMany(args: DeleteByIdsArgs): Promise<unknown>;
  };
  payment: {
    findFirst(args: {
      where: { invoiceId: string };
      orderBy: { createdAt: 'desc' };
      select: { id: true; invoiceId: true; status: true; slipObjectKey: true };
    }): Promise<{ id: string; invoiceId: string; status: string; slipObjectKey: string | null } | null>;
    deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown>;
  };
  auditLog: { deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown> };
  notificationEvent: { deleteMany(args: { where: { branchId: { in: string[] } } }): Promise<unknown> };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
