// RTE: Derives customer detail summary metrics from already-loaded customer data.
// Boundary: pure metrics only; must not fetch, render JSX, or own state.
import type { CustomerDetail } from './customer-detail.types';

const ACTIVE_JOB_STATUSES = ['EN_ROUTE', 'IN_PROGRESS'] as const;

export function buildCustomerMetrics(customer: CustomerDetail) {
  const activeJobCount = customer.jobs.filter((job) => ACTIVE_JOB_STATUSES.includes(job.status as (typeof ACTIVE_JOB_STATUSES)[number])).length;
  const unassignedJobCount = customer.jobs.filter((job) => !job.technician).length;

  return [
    { title: 'เธ—เธตเนเธญเธขเธนเนเธเธฃเธดเธเธฒเธฃ', value: customer.locations.length },
    { title: 'เน€เธเธฃเธทเนเธญเธเนเธญเธฃเน', value: customer.units.length },
    { title: 'เธเธฒเธเธ—เธฑเนเธเธซเธกเธ”', value: customer.jobs.length },
    { title: 'เธเธฒเธเธ—เธตเนเธเธณเธฅเธฑเธเธ”เธณเน€เธเธดเธเธเธฒเธฃ', value: activeJobCount },
    { title: 'เธเธฒเธเธขเธฑเธเนเธกเนเธฃเธฐเธเธธเธเนเธฒเธ', value: unassignedJobCount },
  ];
}
