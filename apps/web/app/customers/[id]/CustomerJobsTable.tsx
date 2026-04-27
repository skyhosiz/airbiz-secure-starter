// RTE: Renders the customer job history table for the customer detail route.
// Boundary: presentation-only; receives already-loaded jobs and must not fetch or mutate data.
import Link from 'next/link';
import { formatDate } from '../../shared/job-formatters';
import { getStatusBadgeClass } from '../../shared/job-status';
import type { CustomerJob } from './customer-detail.types';

type CustomerJobsTableProps = {
  jobs: CustomerJob[];
};

export function CustomerJobsTable({ jobs }: CustomerJobsTableProps) {
  return (
    <section className="card customer-detail-section">
      <h2>เธเธฒเธเธเธญเธเธฅเธนเธเธเนเธฒ</h2>
      {jobs.length === 0 ? (
        <p className="muted">เธฅเธนเธเธเนเธฒเธเธเธเธตเนเธขเธฑเธเนเธกเนเธกเธตเธเธฒเธเนเธเธฃเธฐเธเธ</p>
      ) : (
        <div className="jobs-table-card customer-detail-jobs-table-card">
          <table className="jobs-table customer-detail-jobs-table">
            <thead>
              <tr>
                <th className="jobs-table__header">เธชเธ–เธฒเธเธฐ</th>
                <th className="jobs-table__header">เธเธฃเธฐเน€เธ เธ—เธเธฒเธ</th>
                <th className="jobs-table__header">เน€เธงเธฅเธฒเธเธฑเธ”</th>
                <th className="jobs-table__header">เธ—เธตเนเธญเธขเธนเนเธเธฃเธดเธเธฒเธฃ</th>
                <th className="jobs-table__header">เธเนเธฒเธ</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id} className="customer-detail-jobs-table__row">
                  <td className="jobs-table__cell customer-detail-jobs-table__status">
                    <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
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
                    {job.technician?.fullName ?? 'เธขเธฑเธเนเธกเนเธฃเธฐเธเธธเธเนเธฒเธ'}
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
