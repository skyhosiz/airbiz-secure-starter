// RTE: Prisma-like test fixture contract for SEC-01 branch isolation.
// Boundary: type metadata only; does not create or delete records.
import type { UserRole } from './types';

type DeleteByIds = (args: { where: { id: { in: string[] } } }) => Promise<unknown>;
type IdResult = Promise<{ id: string }>;

type UserCreateData = {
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

type JobCreateData = {
  branchId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
  serviceType: string;
  scheduledStart: Date;
};

export type PrismaClientLike = {
  branch: { create(args: { data: { id: string; name: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  user: {
    create(args: { data: UserCreateData; select: { id: true } }): IdResult;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany: DeleteByIds;
  };
  customer: { create(args: { data: { branchId: string; fullName: string; phone: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  serviceLocation: { create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  airconUnit: {
    create(args: { data: { customerId: string; serviceLocationId: string; brand: string; model: string }; select: { id: true } }): IdResult;
    deleteMany: DeleteByIds;
  };
  job: { create(args: { data: JobCreateData; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  jobPhoto: { deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown> };
  auditLog: { deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown> };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
