export const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

export type JobStatus = (typeof JOB_STATUSES)[number];

export type IsolatedCustomerFixture = {
  apiURL: string;
  branchId: string;
  customerId: string;
  serviceLocationId: string;
  airconUnitId: string;
};

export type IsolatedTechnicianJobFixture = IsolatedCustomerFixture & {
  technicianId: string;
  jobId: string;
  status: JobStatus;
};

export type SecondaryTechnicianFixture = {
  userId: string;
  branchId: string;
};
