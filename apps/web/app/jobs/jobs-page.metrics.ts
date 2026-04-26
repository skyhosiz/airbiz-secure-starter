// RTE: Derives summary metrics for the `/jobs` page from already-loaded jobs.
// Boundary: pure metrics only; must not fetch, render JSX, or own UI state.
import { JOB_STATUSES } from '../shared/job-status';
import type { Job } from './jobs-page.types';

function countJobsByStatus(jobs: Job[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

export function buildJobMetrics(jobs: Job[]) {
  return [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: status, value: countJobsByStatus(jobs, status) })),
    { title: 'ยังไม่ระบุช่าง', value: jobs.filter((job) => !job.technician).length },
  ];
}
