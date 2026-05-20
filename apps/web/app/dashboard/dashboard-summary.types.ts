// RTE: Defines data shapes consumed by the `/dashboard` bounded summary page.
// Boundary: dashboard summary types only; must not fetch, render, or mutate data.
export type DashboardJob = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  } | null;
};

export type DashboardSummary = {
  totalJobs: number;
  byStatus: Record<string, number>;
  activeJobCount: number;
  unassignedJobCount: number;
  activeJobs: DashboardJob[];
  unassignedJobs: DashboardJob[];
  recentJobs: DashboardJob[];
};
