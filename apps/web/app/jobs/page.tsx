import Link from 'next/link';
import { AppShell } from '../../components/AppShell';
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

async function getJobs(): Promise<Job[]> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('โหลดรายการงานไม่สำเร็จ');
  }

  return response.json();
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

function buildJobMetrics(jobs: Job[]) {
  return [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: status, value: countJobsByStatus(jobs, status) })),
    { title: 'ยังไม่ระบุช่าง', value: jobs.filter((job) => !job.technician).length },
  ];
}

export default async function JobsPage() {
  const [jobs, formOptions] = await Promise.all([getJobs(), getJobFormOptions()]);
  const metrics = buildJobMetrics(jobs);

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

      <section className="grid">
        {metrics.map((item) => (
          <div className="card" key={item.title}>
            <p className="muted">{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      <CreateJobForm options={formOptions} />

      {jobs.length === 0 ? (
        <section className="card">
          <h2>ยังไม่มีงาน</h2>
          <p className="muted">เมื่องานถูกเพิ่มจาก API รายการจะแสดงที่นี่</p>
        </section>
      ) : (
        <section className="card">
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>สถานะ</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ประเภทงาน</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>เวลานัด</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ลูกค้า</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>ช่าง</th>
                <th style={{ textAlign: 'left', padding: '10px 8px', borderBottom: '1px solid #283352' }}>เปลี่ยนสถานะ</th>
              </tr>
            </thead>
            <tbody>
              {jobs.map((job) => (
                <tr key={job.id}>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{job.status}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    <Link href={`/jobs/${job.id}`} style={{ textDecoration: 'underline' }}>
                      {job.serviceType}
                    </Link>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>{formatDate(job.scheduledStart)}</td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    <div>
                      <Link href={`/customers/${job.customerId}`} style={{ textDecoration: 'underline' }}>
                        {job.customer.fullName}
                      </Link>
                    </div>
                    <div className="muted">{job.serviceLocation.label}</div>
                    <div className="muted">เครื่องแอร์: {formatAirconUnit(job.airconUnit)}</div>
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    {job.technician && job.technicianId ? (
                      <Link href={`/technician/jobs/${job.technicianId}`} style={{ textDecoration: 'underline' }}>
                        {job.technician.fullName}
                      </Link>
                    ) : (
                      'ยังไม่ระบุช่าง'
                    )}
                  </td>
                  <td style={{ padding: '10px 8px', borderBottom: '1px solid #283352' }}>
                    <UpdateJobStatusForm jobId={job.id} currentStatus={job.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </AppShell>
  );
}
