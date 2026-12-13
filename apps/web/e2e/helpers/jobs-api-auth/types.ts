// RTE: Shared jobs API auth E2E types.
// Boundary: compile-time contracts for test fixtures and API responses only.
import type { LoginCredentials } from '../self-contained-fixtures';

export type UserRole = 'DISPATCHER' | 'TECHNICIAN';
export type JobListItem = { id: string; branchId: string };
export type JobFormOptions = {
  customers: Array<{ id: string; branchId: string }>;
  serviceLocations: Array<{ id: string; customerId: string }>;
  airconUnits: Array<{ id: string; customerId: string; serviceLocationId: string }>;
  technicians: Array<{ id: string; fullName: string }>;
};
export type JobFormBootstrap = { technicians: Array<{ id: string; fullName: string }> };
export type JobFormCustomerSearch = {
  customers: Array<{ id: string; branchId: string; fullName: string; phone: string }>;
  limit: number;
};
export type JobFormCustomerRelations = {
  customer: { id: string; branchId: string; fullName: string; phone: string };
  serviceLocations: Array<{ id: string; customerId: string }>;
  airconUnits: Array<{ id: string; customerId: string; serviceLocationId: string }>;
};
export type CreatedJob = { id: string; branchId: string; status: string };
export type BranchFixture = {
  branchId: string;
  jobId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
  technicianId: string;
};
export type BranchARelations = {
  customerId: string;
  serviceLocationId: string;
  airconUnitId?: string;
  technicianId?: string;
};
export type JobCreateData = BranchARelations & {
  branchId: string;
  serviceType: string;
  scheduledStart: string;
};
export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  dispatcherCredentials: LoginCredentials | null;
  technicianCredentials: LoginCredentials | null;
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
    create(args: { data: { branchId: string; customerId: string; serviceLocationId: string; airconUnitId: string; technicianId: string; serviceType: string; scheduledStart: Date }; select: { id: true } }): IdResult;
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
