// RTE: Defines shared job status constants and display class helpers.
// Boundary: pure constants/helpers only; must not fetch, render JSX, or own form state.
export const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

export type JobStatusText = (typeof JOB_STATUSES)[number];

export function getStatusBadgeClass(status: string) {
  return `status-badge status-badge--${status.toLowerCase().replace(/_/g, '-')}`;
}
