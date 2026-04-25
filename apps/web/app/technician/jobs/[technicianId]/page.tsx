import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../../../components/AppShell';
import { SummaryCards } from '../../../../components/SummaryCards';

type TechnicianJobsPageProps = {
  params: Promise<{
    technicianId: string;
  }>;
};

type TechnicianJob = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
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
  };
};

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

async function getTechnicianJobs(technicianId: string): Promise<TechnicianJob[] | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}`, { cache: 'no-store' });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      return 'unavailable';
    }

    return response.json();
  } catch {
    return 'unavailable';
  }
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('th-TH', {
    dateStyle: 'medium',
    timeStyle: 'short',
    timeZone: 'Asia/Bangkok',
  }).format(new Date(value));
}

function formatAirconUnit(unit: TechnicianJob['airconUnit']) {
  if (!unit) {
    return 'ยังไม่ระบุเครื่องแอร์';
  }

  const name = [unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || 'ไม่ระบุรุ่น';
  return unit.btu ? `${name} (${unit.btu} BTU)` : name;
}

function countJobsByStatus(jobs: TechnicianJob[], status: string) {
  return jobs.filter((job) => job.status === status).length;
}

function buildTechnicianJobMetrics(jobs: TechnicianJob[]) {
  return [
    { title: 'งานทั้งหมด', value: jobs.length },
    ...JOB_STATUSES.map((status) => ({ title: status, value: countJobsByStatus(jobs, status) })),
  ];
}

export default async function TechnicianJobsPage({ params }: TechnicianJobsPageProps) {
  const { technicianId } = await params;
  const jobs = await getTechnicianJobs(technicianId);

  if (!jobs) {
    notFound();
  }

  if (jobs === 'unavailable') {
    return (
      <AppShell>
        <section className="card">
          <Link href="/jobs" className="muted">
            กลับไปหน้างาน
          </Link>
          <h1>ข้อมูลงานของช่างใช้งานไม่ได้ชั่วคราว</h1>
          <p className="muted">หน้าตอนนี้ยังแสดงรายการงานของช่างคนนี้ไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
        </section>
      </AppShell>
    );
  }

  const technicianName = jobs[0]?.technician.fullName ?? 'ช่าง';
  const metrics = buildTechnicianJobMetrics(jobs);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Technician</p>
          <h1>งานของ{technicianName}</h1>
          <p className="page-header__subtitle">รายการงานสำหรับช่างแบบอ่านอย่างเดียว</p>
        </div>
        <div className="page-header__actions">
          <Link href="/jobs" className="muted">
            กลับไปหน้างาน
          </Link>
        </div>
      </section>

      <SummaryCards items={metrics} />

      {jobs.length === 0 ? (
        <section className="card">
          <h2>ยังไม่มีงานที่ได้รับมอบหมาย</h2>
          <p className="muted">เมื่อมีงานที่มอบหมายให้ช่างคนนี้ รายการจะแสดงที่หน้านี้</p>
        </section>
      ) : (
        <section className="technician-job-list">
          {jobs.map((job) => (
            <article key={job.id} className="card technician-job-card">
              <div className="technician-job-card__time">{formatDate(job.scheduledStart)}</div>
              <h2 className="technician-job-card__title">
                <Link href={`/technician/jobs/${technicianId}/${job.id}`} style={{ textDecoration: 'underline' }}>
                  {job.serviceType}
                </Link>
              </h2>
              <dl className="technician-job-card__details">
                <div>
                  <dt className="technician-job-card__label">สถานะ</dt>
                  <dd className="technician-job-card__value">{job.status}</dd>
                </div>
                <div>
                  <dt className="technician-job-card__label">ลูกค้า</dt>
                  <dd className="technician-job-card__value">{job.customer.fullName}</dd>
                </div>
                <div>
                  <dt className="technician-job-card__label">ที่อยู่บริการ</dt>
                  <dd className="technician-job-card__value">{job.serviceLocation.label}</dd>
                </div>
                <div>
                  <dt className="technician-job-card__label">เครื่องแอร์</dt>
                  <dd className="technician-job-card__value">{formatAirconUnit(job.airconUnit)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </section>
      )}
    </AppShell>
  );
}
