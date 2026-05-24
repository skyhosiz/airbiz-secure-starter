// RTE: Types for customer detail-summary E2E fixtures.
// Boundary: test-only shape declarations; must not fetch or mutate data.
import type { LoginCredentials } from '../self-contained-fixtures';

export type CustomerDetailSummaryRole = 'OWNER' | 'ADMIN' | 'DISPATCHER' | 'TECHNICIAN';

export type CustomerDetailSummaryFixture = {
  branchId: string;
  customerId: string;
  foreignCustomerId: string;
  jobId: string;
  serviceType: string;
  locationId: string;
  unitId: string;
  createdJobIds: string[];
  createdUnitIds: string[];
  createdLocationIds: string[];
  createdCustomerIds: string[];
  createdUserIds: string[];
  foreignBranchId: string;
  credentials: Record<CustomerDetailSummaryRole, LoginCredentials>;
};

export type DetailSummaryPayload = {
  customer: Record<string, unknown> & {
    id: string;
    fullName: string;
    phone: string;
    notes: string | null;
  };
  metrics: {
    locationCount: number;
    unitCount: number;
    totalJobs: number;
    activeJobCount: number;
    unassignedJobCount: number;
  };
  rowLimit: number;
  jobs: Array<{ id: string; serviceType: string; status: string; technician: unknown }>;
  units: unknown[];
  locations: unknown[];
};
