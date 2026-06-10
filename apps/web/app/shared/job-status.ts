// RTE: Defines shared job status constants and display class helpers.
// Boundary: pure constants/helpers only; must not fetch, render JSX, or own form state.
export const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

export type JobStatusText = (typeof JOB_STATUSES)[number];

export const JOB_STATUS_LABELS_TH = {
  SCHEDULED: 'นัดหมายแล้ว',
  EN_ROUTE: 'กำลังเดินทาง',
  IN_PROGRESS: 'กำลังทำงาน',
  COMPLETED: 'เสร็จงาน',
  CANCELLED: 'ยกเลิก',
} satisfies Record<JobStatusText, string>;

export function getJobStatusLabel(status: string) {
  return Object.prototype.hasOwnProperty.call(JOB_STATUS_LABELS_TH, status)
    ? JOB_STATUS_LABELS_TH[status as JobStatusText]
    : status;
}

export function getStatusBadgeClass(status: string) {
  return `status-badge status-badge--${status.toLowerCase().replace(/_/g, '-')}`;
}
