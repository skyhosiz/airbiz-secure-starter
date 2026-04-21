import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '../../../../components/Nav';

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

async function getTechnicianJobs(technicianId: string): Promise<TechnicianJob[] | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}`, { cache: 'no-store' });

  if (response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error('โหลดรายการงานของช่างไม่สำเร็จ');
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

  const technicianName = jobs[0]?.technician.fullName ?? 'ช่าง';
  const metrics = buildTechnicianJobMetrics(jobs);

  return (
    <main className="container">
      <Nav />
      <section className="card">
        <h1>งานของ{technicianName}</h1>
        <p className="muted">รายการงานสำหรับช่างแบบอ่านอย่างเดียว</p>
      </section>

      <section className="grid">
        {metrics.map((item) => (
          <div className="card" key={item.title}>
            <p className="muted">{item.title}</p>
            <h2>{item.value}</h2>
          </div>
        ))}
      </section>

      {jobs.length === 0 ? (
        <section className="card">
          <h2>ยังไม่มีงานที่ได้รับมอบหมาย</h2>
          <p className="muted">เมื่อมีงานที่มอบหมายให้ช่างคนนี้ รายการจะแสดงที่หน้านี้</p>
        </section>
      ) : (
        <section style={{ display: 'grid', gap: '12px' }}>
          {jobs.map((job) => (
            <article key={job.id} className="card">
              <div className="muted">{formatDate(job.scheduledStart)}</div>
              <h2 style={{ marginBottom: '8px' }}>
                <Link href={`/technician/jobs/${technicianId}/${job.id}`} style={{ textDecoration: 'underline' }}>
                  {job.serviceType}
                </Link>
              </h2>
              <dl className="grid">
                <div>
                  <dt className="muted">สถานะ</dt>
                  <dd style={{ margin: 0 }}>{job.status}</dd>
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
            </article>
          ))}
        </section>
      )}
    </main>
  );
}
