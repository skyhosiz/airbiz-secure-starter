// RTE: Shared service jobs summary E2E types.
// Boundary: compile-time contracts for test fixtures and report responses only.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'DISPATCHER' | 'TECHNICIAN';
export type JobStatus = 'SCHEDULED' | 'EN_ROUTE' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';
export type BranchFixture = {
  branchId: string;
  dispatcherCredentials: LoginCredentials;
  technicianCredentials: LoginCredentials;
  scheduledJobId: string;
  completedJobId: string;
  cancelledJobId: string;
  overflowJobIds: string[];
  branchBJobId: string;
};
export type ServiceJobsSummary = {
  range: { from: string; to: string };
  totalJobs: number;
  byStatus: Record<JobStatus, number>;
  assignedJobs: number;
  unassignedJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  upcomingJobs: number;
};
export type ServiceJobDrilldownRow = {
  id: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  status: JobStatus;
  serviceType: string;
  customer: { fullName: string };
  technician: { fullName: string } | null;
  serviceLocation: { label: string };
  airconUnit: { brand: string | null; model: string | null; serialNumber: string | null; btu: number | null } | null;
};
export type SetupState = {
  blocker: string | null;
  cleanup: string;
  fixture: BranchFixture | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdAirconUnitIds: string[];
  createdJobIds: string[];
};
type DeleteByIds = (args: { where: { id: { in: string[] } } }) => Promise<unknown>;
type IdResult = Promise<{ id: string }>;
export type PrismaClientLike = {
  branch: { create(args: { data: { id: string; name: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  user: {
    create(args: {
      data: { branchId: string; fullName: string; email: string; passwordHash: string; passwordResetRequired: boolean; passwordChangedAt: null; passwordResetRequiredAt: null; passwordResetExpiresAt: null; role: UserRole; isActive: boolean };
      select: { id: true };
    }): IdResult;
    updateMany(args: { where: { id: { in: string[] } }; data: { isActive: false } }): Promise<unknown>;
    deleteMany: DeleteByIds;
  };
  customer: { create(args: { data: { branchId: string; fullName: string; phone: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  serviceLocation: { create(args: { data: { customerId: string; label: string; addressLine1: string }; select: { id: true } }): IdResult; deleteMany: DeleteByIds };
  airconUnit: {
    create(args: { data: { customerId: string; serviceLocationId: string; brand: string; model: string }; select: { id: true } }): IdResult;
    deleteMany: DeleteByIds;
  };
  job: {
    create(args: { data: { branchId: string; customerId: string; serviceLocationId: string; airconUnitId: string; technicianId?: string; serviceType: string; scheduledStart: Date; status: JobStatus }; select: { id: true } }): IdResult;
    deleteMany: DeleteByIds;
  };
  jobPhoto: { deleteMany(args: { where: { jobId: { in: string[] } } }): Promise<unknown> };
  invoice: {
    findMany(args: { where: { jobId: { in: string[] } }; select: { id: true } }): Promise<Array<{ id: string }>>;
    deleteMany: DeleteByIds;
  };
  payment: { deleteMany(args: { where: { invoiceId: { in: string[] } } }): Promise<unknown> };
  auditLog: { deleteMany(args: { where: { OR: Array<{ userId: { in: string[] } } | { entityId: { in: string[] } }> } }): Promise<unknown> };
  $transaction<T>(callback: (transaction: PrismaClientLike) => Promise<T>): Promise<T>;
  $disconnect(): Promise<void>;
};
