// RTE: Renders the core job detail summary on the technician job detail route.
// Boundary: presentation-only; receives already-loaded job data and must not fetch or mutate.
import { formatAirconUnit, formatDate } from '../../../../shared/job-formatters';
import type { TechnicianJobDetail } from './technician-job-detail.types';

type TechnicianJobInfoCardProps = {
  job: Pick<
    TechnicianJobDetail,
    'status' | 'serviceType' | 'scheduledStart' | 'scheduledEnd' | 'customer' | 'serviceLocation' | 'airconUnit'
  >;
};

export function TechnicianJobInfoCard({ job }: TechnicianJobInfoCardProps) {
  return (
    <section className="card">
      <dl className="grid">
        <div>
          <dt className="muted">สถานะ</dt>
          <dd style={{ margin: 0 }}>{job.status}</dd>
        </div>
        <div>
          <dt className="muted">ประเภทงาน</dt>
          <dd style={{ margin: 0 }}>{job.serviceType}</dd>
        </div>
        <div>
          <dt className="muted">เวลาเริ่ม</dt>
          <dd style={{ margin: 0 }}>{formatDate(job.scheduledStart)}</dd>
        </div>
        <div>
          <dt className="muted">เวลาสิ้นสุด</dt>
          <dd style={{ margin: 0 }}>{job.scheduledEnd ? formatDate(job.scheduledEnd) : 'ยังไม่ระบุ'}</dd>
        </div>
        <div>
          <dt className="muted">ลูกค้า</dt>
          <dd style={{ margin: 0 }}>{job.customer.fullName}</dd>
        </div>
        <div>
          <dt className="muted">ที่อยู่บริการ</dt>
          <dd style={{ margin: 0 }}>{job.serviceLocation.label}</dd>
        </div>
        <div>
          <dt className="muted">เครื่องแอร์</dt>
          <dd style={{ margin: 0 }}>{formatAirconUnit(job.airconUnit)}</dd>
        </div>
      </dl>
    </section>
  );
}
