// RTE: Derives dashboard metric cards from bounded dashboard summary payloads.
// Boundary: pure metrics only; must not fetch, render JSX, or own UI state.
import { getJobStatusLabel, JOB_STATUSES } from '../shared/job-status';
import type { DashboardSummary } from './dashboard-summary.types';

export function buildDashboardMetrics(summary: DashboardSummary) {
  return [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    ...JOB_STATUSES.map((status) => ({ title: getJobStatusLabel(status), value: summary.byStatus[status] ?? 0 })),
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobCount },
  ];
}
