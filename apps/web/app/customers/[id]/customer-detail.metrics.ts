// RTE: Derives customer detail summary metrics from already-loaded customer data.
// Boundary: pure metrics only; must not fetch, render JSX, or own state.
import type { CustomerDetailMetrics } from './customer-detail.types';

export function buildCustomerMetrics(metrics: CustomerDetailMetrics) {
  return [
    { title: 'ที่อยู่บริการ', value: metrics.locationCount },
    { title: 'เครื่องแอร์', value: metrics.unitCount },
    { title: 'งานทั้งหมด', value: metrics.totalJobs },
    { title: 'งานที่กำลังดำเนินการ', value: metrics.activeJobCount },
    { title: 'งานยังไม่ระบุช่าง', value: metrics.unassignedJobCount },
  ];
}
