// RTE: Shared SEC-01 technician branch-isolation E2E types.
// Boundary: test contracts only; no product authorization behavior.
import type { LoginCredentials } from '../self-contained-fixtures';

export type StaffRole = 'OWNER' | 'ADMIN' | 'DISPATCHER';
export type UserRole = StaffRole | 'TECHNICIAN';

export type BranchFixture = {
  branchId: string;
  technicianId: string;
  jobId: string;
};

export type PhotoFixture = {
  id: string;
};

export type SetupState = {
  blocker: string | null;
  cleanup: string;
  residue: string;
  branchA: BranchFixture | null;
  branchB: BranchFixture | null;
  branchAPhoto: PhotoFixture | null;
  branchBPhoto: PhotoFixture | null;
  staffCredentials: Record<StaffRole, LoginCredentials> | null;
  branchATechnicianCredentials: LoginCredentials | null;
  branchBTechnicianCredentials: LoginCredentials | null;
  createdBranchIds: string[];
  createdUserIds: string[];
  createdCustomerIds: string[];
  createdServiceLocationIds: string[];
  createdAirconUnitIds: string[];
  createdJobIds: string[];
};
