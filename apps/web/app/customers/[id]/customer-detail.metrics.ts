// RTE: Derives customer detail summary metrics from already-loaded customer data.
// Boundary: pure metrics only; must not fetch, render JSX, or own state.
import type { CustomerDetail } from './customer-detail.types';

const ACTIVE_JOB_STATUSES = ['EN_ROUTE', 'IN_PROGRESS'] as const;

export function buildCustomerMetrics(customer: CustomerDetail) {
  const activeJobCount = customer.jobs.filter((job) => ACTIVE_JOB_STATUSES.includes(job.status as (typeof ACTIVE_JOB_STATUSES)[number])).length;
  const unassignedJobCount = customer.jobs.filter((job) => !job.technician).length;

  return [
    { title: 'ที่อยู่บริการ', value: customer.locations.length },
    { title: 'เครื่องแอร์', value: customer.units.length },
    { title: 'งานทั้งหมด', value: customer.jobs.length },
    { title: 'งานที่กำลังดำเนินการ', value: activeJobCount },
    { title: 'งานยังไม่ระบุช่าง', value: unassignedJobCount },
  ];
}