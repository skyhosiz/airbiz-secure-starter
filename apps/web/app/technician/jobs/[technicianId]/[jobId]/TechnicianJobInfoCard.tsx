// RTE: Renders the core job detail summary on the technician job detail route.
// Boundary: presentation-only; receives already-loaded job data and must not fetch or mutate.
import { formatAirconUnit, formatDate } from '../../../../shared/job-formatters';
import { getJobStatusLabel } from '../../../../shared/job-status';
import type { TechnicianJobDetail } from './technician-job-detail.types';

type TechnicianJobInfoCardProps = {
  job: Pick<
    TechnicianJobDetail,
    'status' | 'serviceType' | 'scheduledStart' | 'scheduledEnd' | 'customer' | 'serviceLocation' | 'airconUnit'
  >;
};

export function TechnicianJobInfoCard({ job }: TechnicianJobInfoCardProps) {
  return (
    <section className="card technician-job-detail-card technician-job-detail-info">
      <dl className="technician-job-detail-info-grid">
        <div className="technician-job-detail-info-item technician-job-detail-info-item--status">
          <dt className="muted technician-job-detail-label">สถานะ</dt>
          <dd className="technician-job-detail-value">{getJobStatusLabel(job.status)}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">ประเภทงาน</dt>
          <dd className="technician-job-detail-value">{job.serviceType}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">เวลาเริ่ม</dt>
          <dd className="technician-job-detail-value">{formatDate(job.scheduledStart)}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">เวลาสิ้นสุด</dt>
          <dd className="technician-job-detail-value">{job.scheduledEnd ? formatDate(job.scheduledEnd) : 'ยังไม่ระบุ'}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">ลูกค้า</dt>
          <dd className="technician-job-detail-value">{job.customer.fullName}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">ที่อยู่บริการ</dt>
          <dd className="technician-job-detail-value">{job.serviceLocation.label}</dd>
        </div>
        <div className="technician-job-detail-info-item">
          <dt className="muted technician-job-detail-label">เครื่องแอร์</dt>
          <dd className="technician-job-detail-value">{formatAirconUnit(job.airconUnit)}</dd>
        </div>
      </dl>
    </section>
  );
}
