// RTE: Derives `/jobs` summary metrics from full aggregate API fields.
// Boundary: pure metrics only; must not fetch, render JSX, or own UI state.
import { getJobStatusLabel, JOB_STATUSES } from '../shared/job-status';
import type { JobsListSummary } from './jobs-page.types';

export function buildJobMetrics(summary: JobsListSummary) {
  return [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    ...JOB_STATUSES.map((status) => ({ title: getJobStatusLabel(status), value: summary.byStatus[status] ?? 0 })),
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobCount },
  ];
}
