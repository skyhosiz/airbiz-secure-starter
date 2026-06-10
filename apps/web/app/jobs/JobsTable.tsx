// RTE: Renders the `/jobs` server-side jobs table with existing links and status update client child.
// Boundary: presentation-only; receives already-loaded jobs and must not fetch data or own client state.
import Link from 'next/link';
import { formatAirconUnit, formatDate } from '../shared/job-formatters';
import { getJobStatusLabel, getStatusBadgeClass } from '../shared/job-status';
import { UpdateJobStatusForm } from './UpdateJobStatusForm';
import type { Job } from './jobs-page.types';

type JobsTableProps = {
  jobs: Job[];
};

export function JobsTable({ jobs }: JobsTableProps) {
  return (
    <section className="card jobs-table-card jobs-page-table-card">
      <table className="jobs-table jobs-page-table">
        <thead>
          <tr>
            <th className="jobs-table__header">สถานะ</th>
            <th className="jobs-table__header">ประเภทงาน</th>
            <th className="jobs-table__header">เวลานัด</th>
            <th className="jobs-table__header">ลูกค้า</th>
            <th className="jobs-table__header">ช่าง</th>
            <th className="jobs-table__header">เปลี่ยนสถานะ</th>
          </tr>
        </thead>
        <tbody>
          {jobs.map((job) => (
            <tr key={job.id} className="jobs-page-table__row">
              <td className="jobs-table__cell jobs-page-table__status">
                <span className={getStatusBadgeClass(job.status)}>{getJobStatusLabel(job.status)}</span>
              </td>
              <td className="jobs-table__cell jobs-page-table__service">
                <Link href={`/jobs/${job.id}`} className="jobs-page-table__job-link">
                  {job.serviceType}
                </Link>
              </td>
              <td className="jobs-table__cell jobs-page-table__schedule">{formatDate(job.scheduledStart)}</td>
              <td className="jobs-table__cell jobs-page-table__customer">
                <div>
                  <Link href={`/customers/${job.customerId}`} className="jobs-page-table__customer-link">
                    {job.customer.fullName}
                  </Link>
                </div>
                <div className="jobs-table__secondary">{job.serviceLocation.label}</div>
                <div className="jobs-table__secondary">เครื่องแอร์: {formatAirconUnit(job.airconUnit)}</div>
              </td>
              <td className="jobs-table__cell jobs-page-table__technician">
                {job.technician && job.technicianId ? (
                  <Link href={`/technician/jobs/${job.technicianId}`} className="jobs-page-table__technician-link">
                    {job.technician.fullName}
                  </Link>
                ) : (
                  'ยังไม่ระบุช่าง'
                )}
              </td>
              <td className="jobs-table__cell jobs-page-table__action">
                <UpdateJobStatusForm jobId={job.id} currentStatus={job.status} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
