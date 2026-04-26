import Link from 'next/link';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { CreateJobForm } from './CreateJobForm';
import { UpdateJobStatusForm } from './UpdateJobStatusForm';

type JobFormOptions = {
  customers: Array<{
    id: string;
    branchId: string;
    fullName: string;
    phone: string;
  }>;
  serviceLocations: Array<{
    id: string;
    customerId: string;
    label: string;
    addressLine1: string;
  }>;
  airconUnits: Array<{
    id: string;
    customerId: string;
    serviceLocationId: string;
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  }>;
  technicians: Array<{
    id: string;
    fullName: string;
  }>;
};

type Job = {
  id: string;
  customerId: string;
  serviceLocationId: string;
  technicianId: string | null;
  serviceType: string;
  scheduledStart: string;
  status: string;
  customer: {
    fullName: string;
  };
  serviceLocation: {
    label: string;
  };
  airconUnit: {
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  } | null;
  technician: {
    fullName: string;
  } | null;
};

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

async function getJobs(): Promise<Job[] | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs`, { cache: 'no-store' });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

async function getJobFormOptions(): Promise<JobFormOptions> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs/form-options`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('โหลดข้อมูลสำหรับสร้างงานไม่สำเร็จ');
  }

  return response.json();
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Bangkok',
  }).format(new Date(value));
}

function formatAirconUnit(unit: Job['airconUnit']) {
  if (!unit) {
    return 'ยังไม่ระบุเครื่องแอร์';
  }

  const name = [unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || 'ไม่ระบุรุ่น';
  return unit.btu ? `${name} (${unit.btu} BTU)` : name;
}

function countJobsByStatus(jobs: Job[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

function getStatusBadgeClass(status: string) {
  return `status-badge status-badge--${status.toLowerCase().replace(/_/g, '-')}`;
}

function buildJobMetrics(jobs: Job[]) {
  return [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: status, value: countJobsByStatus(jobs, status) })),
    { title: 'ยังไม่ระบุช่าง', value: jobs.filter((job) => !job.technician).length },
  ];
}

export default async function JobsPage() {
  const jobs = await getJobs();
  const isJobsUnavailable = !jobs;
  let formOptions: JobFormOptions | null = null;

  if (!isJobsUnavailable) {
    try {
      formOptions = await getJobFormOptions();
    } catch {
      formOptions = null;
    }
  }

  const metrics = jobs ? buildJobMetrics(jobs) : [];

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Dispatch</p>
          <h1>งาน</h1>
          <p className="page-header__subtitle">รายการงานจากระบบจริง</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /jobs</p>
        </div>
      </section>

      {isJobsUnavailable ? (
        <section className="card">
          <h2>ข้อมูลงานใช้งานไม่ได้ชั่วคราว</h2>
          <p className="muted">หน้าตอนนี้ยังแสดงรายการงานไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
        </section>
      ) : (
        <>
          <SummaryCards items={metrics} />

          {formOptions ? (
            <CreateJobForm options={formOptions} />
          ) : (
            <section className="card">
              <h2>ยังสร้างงานใหม่ไม่ได้ชั่วคราว</h2>
              <p className="muted">ข้อมูลรายการงานยังแสดงได้ตามปกติ แต่ข้อมูลสำหรับฟอร์มสร้างงานยังไม่พร้อม</p>
            </section>
          )}

          {jobs.length === 0 ? (
            <section className="card">
              <h2>ยังไม่มีงาน</h2>
              <p className="muted">เมื่องานถูกเพิ่มจาก API รายการจะแสดงที่นี่</p>
            </section>
          ) : (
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
                        <span className={getStatusBadgeClass(job.status)}>{job.status}</span>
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
          )}
        </>
      )}
    </AppShell>
  );
}
