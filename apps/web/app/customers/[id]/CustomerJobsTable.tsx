// RTE: Renders the customer job history table for the customer detail route.
// Boundary: presentation-only; receives already-loaded jobs and must not fetch or mutate data.
import Link from 'next/link';
import { formatDate } from '../../shared/job-formatters';
import { getJobStatusLabel, getStatusBadgeClass } from '../../shared/job-status';
import type { CustomerJob } from './customer-detail.types';

type CustomerJobsTableProps = {
  jobs: CustomerJob[];
  totalJobs: number;
  rowLimit: number;
};

export function CustomerJobsTable({ jobs, totalJobs, rowLimit }: CustomerJobsTableProps) {
  const isCapped = totalJobs > jobs.length;

  return (
    <section className="card customer-detail-section" data-testid="customer-jobs">
      <h2>งานของลูกค้า</h2>
      {jobs.length === 0 ? (
        <p className="muted">ลูกค้าคนนี้ยังไม่มีงานในระบบ ไปที่หน้า Jobs แล้วเลือกลูกค้าและที่อยู่บริการนี้เมื่อพร้อมสร้างงาน</p>
      ) : (
        <div className="jobs-table-card customer-detail-jobs-table-card">
          {isCapped ? (
            <p className="muted">
              แสดงงานล่าสุด {rowLimit} รายการจากทั้งหมด {totalJobs} รายการ
            </p>
          ) : null}
          <table className="jobs-table customer-detail-jobs-table">
            <thead>
              <tr>
                <th className="jobs-table__header">สถานะ</th>
                <th className="jobs-table__header">ประเภทงาน</th>
                <th className="jobs-table__header">เวลานัด</th>
                <th className="jobs-table__header">ที่อยู่บริการ</th>
                <th className="jobs-table__header">ช่าง</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="customer-detail-jobs-table__row">
                  <td className="jobs-table__cell customer-detail-jobs-table__status">
                    <span className={getStatusBadgeClass(job.status)}>{getJobStatusLabel(job.status)}</span>
                  </td>
                  <td className="jobs-table__cell customer-detail-jobs-table__service">
                    <Link href={`/jobs/${job.id}`} className="customer-detail-jobs-table__link">
                      {job.serviceType}
                    </Link>
                  </td>
                  <td className="jobs-table__cell customer-detail-jobs-table__schedule">{formatDate(job.scheduledStart)}</td>
                  <td className="jobs-table__cell customer-detail-jobs-table__location">
                    {job.serviceLocation.label}
                  </td>
                  <td className="jobs-table__cell customer-detail-jobs-table__technician">
                    {job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
