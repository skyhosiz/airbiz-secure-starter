// RTE: Defines data shapes consumed by the `/jobs` server page and table.
// Boundary: jobs-page data types only; shared create-job form types stay in create-job.types.
export type Job = {
  id: string;
  customerId: string;
  serviceLocationId: string;
  technicianId: string | null;
  serviceType: string;
  scheduledStart: string;
  status: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  airconUnit: {
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  } | null;
  technician: {
    fullName: string;
  } | null;
};

export type JobsListSummary = {
  totalJobs: number;
  byStatus: Record<string, number>;
  unassignedJobCount: number;
  rowLimit: number;
  jobs: Job[];
};
