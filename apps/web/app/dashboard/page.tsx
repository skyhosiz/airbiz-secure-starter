import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../auth/session';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { formatDate } from '../shared/job-formatters';
import { getStatusBadgeClass } from '../shared/job-status';
import { DashboardNextActions } from './DashboardNextActions';

type DashboardJob = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  technician: {
    fullName: string;
  } | null;
};

const STATUS_LABELS: Record<string, string> = {
  SCHEDULED: 'SCHEDULED',
  EN_ROUTE: 'EN_ROUTE',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

async function getJobs(): Promise<DashboardJob[]> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลดรายการงานสำหรับ dashboard ไม่สำเร็จ');
  }

  return response.json();
}

function getStatusLabel(status: string) {
  return STATUS_LABELS[status] ?? status;
}

function buildMetrics(jobs: DashboardJob[]) {
  return [
    { title: 'งานทั้งหมด', value: jobs.length },
    { title: 'SCHEDULED', value: jobs.filter((job) => job.status === 'SCHEDULED').length },
    { title: 'EN_ROUTE', value: jobs.filter((job) => job.status === 'EN_ROUTE').length },
    { title: 'IN_PROGRESS', value: jobs.filter((job) => job.status === 'IN_PROGRESS').length },
    { title: 'COMPLETED', value: jobs.filter((job) => job.status === 'COMPLETED').length },
    { title: 'CANCELLED', value: jobs.filter((job) => job.status === 'CANCELLED').length },
    { title: 'ยังไม่ระบุช่าง', value: jobs.filter((job) => !job.technician).length },
  ];
}

export default async function DashboardPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/dashboard');
  }

  try {
    const jobs = await getJobs();
    const metrics = buildMetrics(jobs);
    const activeJobs = jobs.filter((job) => job.status === 'EN_ROUTE' || job.status === 'IN_PROGRESS');
    const unassignedJobs = jobs.filter((job) => !job.technician);
    const recentJobs = jobs.slice(0, 5);

    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Operations</p>
            <h1>Dashboard</h1>
            <p className="page-header__subtitle">สรุปภาพรวมงานแบบ read-only จากข้อมูลจริงของระบบ</p>
          </div>
          <div className="page-header__actions">
            <p className="muted">GET /jobs</p>
          </div>
        </section>

        <SummaryCards items={metrics} />
        <DashboardNextActions
          activeJobCount={activeJobs.length}
          unassignedJobCount={unassignedJobs.length}
          totalJobCount={jobs.length}
        />

        <section className="card">
          <h2>งานที่กำลังดำเนินการ</h2>
          <p className="muted">นับเฉพาะงานสถานะ EN_ROUTE และ IN_PROGRESS จาก GET /jobs เท่านั้น</p>
          {activeJobs.length === 0 ? (
            <p className="muted">ยังไม่มีงานสถานะ EN_ROUTE หรือ IN_PROGRESS</p>
          ) : (
            <div className="technician-job-list dashboard-job-list">
              {activeJobs.map((job) => (
                <article key={job.id} className="technician-job-card dashboard-job-card">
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
              ))}
            </div>
          )}
        </section>

        <section className="card">
          <h2>งานที่ยังไม่ระบุช่าง</h2>
          <p className="muted">นับเฉพาะงานที่ยังไม่มีช่างจาก GET /jobs เท่านั้น</p>
          {unassignedJobs.length === 0 ? (
            <p className="muted">งานทั้งหมดมีช่างแล้ว</p>
          ) : (
            <div className="technician-job-list dashboard-job-list">
              {unassignedJobs.map((job) => (
                <article key={job.id} className="technician-job-card dashboard-job-card">
                  <h3 className="technician-job-card__title">
                    <Link href={`/jobs/${job.id}`} className="dashboard-job-card__link">{job.serviceType}</Link>
                  </h3>
                  <p className="muted">
                    สถานะ: <span className={getStatusBadgeClass(job.status)}>{getStatusLabel(job.status)}</span>
                  </p>
                  <p className="muted">เวลานัด: {formatDate(job.scheduledStart)}</p>
                  <p className="muted">ลูกค้า: {job.customer.fullName}</p>
                  <p className="muted">สถานที่: {job.serviceLocation.label}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        {jobs.length === 0 ? (
          <section className="card">
            <h2>ยังไม่มีงาน</h2>
            <p className="muted">เมื่อมีข้อมูลงานจาก API แล้ว dashboard จะสรุปข้อมูลให้อัตโนมัติ</p>
            <p>
              <Link href="/jobs">ไปที่หน้ารายการงาน</Link>
            </p>
          </section>
        ) : (
          <section className="card">
            <h2>รายการงาน</h2>
            <p className="muted">แสดงตัวอย่าง 5 งานจากระบบ</p>
            <div className="technician-job-list dashboard-job-list">
              {recentJobs.map((job) => (
                <article key={job.id} className="technician-job-card dashboard-job-card">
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
              ))}
            </div>
            <p>
              <Link href="/jobs">ดูรายการงานทั้งหมด</Link>
            </p>
          </section>
        )}
      </AppShell>
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';

    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Operations</p>
            <h1>Dashboard</h1>
            <p className="page-header__subtitle">สรุปภาพรวมงานแบบ read-only จากข้อมูลจริงของระบบ</p>
          </div>
          <div className="page-header__actions">
            <p className="muted">GET /jobs</p>
          </div>
        </section>

        <section className="card">
          <h2>ยังโหลด dashboard ไม่สำเร็จ</h2>
          <p className="muted">หน้า /jobs ยังใช้ดูข้อมูลงานได้ตามปกติ</p>
          <p className="muted">สาเหตุล่าสุด: {message}</p>
          <p>
            <Link href="/jobs">ไปที่หน้ารายการงาน</Link>
          </p>
        </section>
      </AppShell>
    );
  }
}
