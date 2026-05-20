// RTE: Renders bounded dashboard job sections from already-loaded summary data.
// Boundary: display-only; must not fetch, mutate, or make payment decisions.
import Link from 'next/link';
import { formatDate } from '../shared/job-formatters';
import { getStatusBadgeClass } from '../shared/job-status';
import type { DashboardJob, DashboardSummary } from './dashboard-summary.types';

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'SCHEDULED',
  EN_ROUTE: 'EN_ROUTE',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

function getStatusLabel(status: string) {
  return STATUS_LABELS[status] ?? status;
}

function DashboardJobCard({ job }: { job: DashboardJob }) {
  return (
    <article className="technician-job-card dashboard-job-card">
      <h3 className="technician-job-card__title">
        <Link href={`/jobs/${job.id}`} className="dashboard-job-card__link">{job.serviceType}</Link>
      </h3>
      <p className="muted">
        สถานะ: <span className={getStatusBadgeClass(job.status)}>{getStatusLabel(job.status)}</span>
      </p>
      <p className="muted">เวลานัด: {formatDate(job.scheduledStart)}</p>
      <p className="muted">ลูกค้า: {job.customer.fullName}</p>
      <p className="muted">สถานที่: {job.serviceLocation.label}</p>
      <p className="muted">ช่าง: {job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}</p>
    </article>
  );
}

function DashboardJobList({ jobs }: { jobs: DashboardJob[] }) {
  return (
    <div className="technician-job-list dashboard-job-list">
      {jobs.map((job) => (
        <DashboardJobCard key={job.id} job={job} />
      ))}
    </div>
  );
}

export function DashboardJobSections({ summary }: { summary: DashboardSummary }) {
  return (
    <>
      <section className="card">
        <h2>งานที่กำลังดำเนินการ</h2>
        <p className="muted">นับจาก dashboard summary เฉพาะสถานะ EN_ROUTE และ IN_PROGRESS</p>
        {summary.activeJobCount === 0 ? (
          <p className="muted">ยังไม่มีงานสถานะ EN_ROUTE หรือ IN_PROGRESS</p>
        ) : (
          <DashboardJobList jobs={summary.activeJobs} />
        )}
      </section>

      <section className="card">
        <h2>งานที่ยังไม่ระบุช่าง</h2>
        <p className="muted">นับจาก dashboard summary เฉพาะงานที่ยังไม่มีช่าง</p>
        {summary.unassignedJobCount === 0 ? (
          <p className="muted">งานทั้งหมดมีช่างแล้ว</p>
        ) : (
          <DashboardJobList jobs={summary.unassignedJobs} />
        )}
      </section>

      {summary.totalJobs === 0 ? (
        <section className="card">
          <h2>ยังไม่มีงาน</h2>
          <p className="muted">เมื่อมีข้อมูลงานจาก API แล้ว dashboard จะสรุปข้อมูลให้อัตโนมัติ</p>
          <p>
            <Link href="/jobs">ไปที่หน้ารายการงาน</Link>
          </p>
        </section>
      ) : (
        <section className="card">
          <h2>รายการงานล่าสุด</h2>
          <p className="muted">แสดงตัวอย่างล่าสุดไม่เกิน 5 งานจาก dashboard summary</p>
          <DashboardJobList jobs={summary.recentJobs} />
          <p>
            <Link href="/jobs">ดูรายการงานทั้งหมด</Link>
          </p>
        </section>
      )}
    </>
  );
}
