import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Nav } from '../../../components/Nav';

type JobDetailPageProps = {
  params: Promise<{
    id: string;
  }>;
};

type JobDetail = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  technicianNotes: string | null;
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
  _count: {
    photos: number;
  };
};

async function getJobDetail(id: string): Promise<JobDetail | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/${id}`, { cache: 'no-store' });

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

function formatAirconUnit(unit: JobDetail['airconUnit']) {
  if (!unit) {
    return 'ยังไม่ระบุเครื่องแอร์';
  }

  const name = [unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || 'ไม่ระบุรุ่น';
  return unit.btu ? `${name} (${unit.btu} BTU)` : name;
}

export default async function JobDetailPage({ params }: JobDetailPageProps) {
  const { id } = await params;
  const job = await getJobDetail(id);

  if (!job) {
    notFound();
  }

  if (job === 'unavailable') {
    return (
      <main className="container">
        <Nav />
        <section className="card">
          <Link href="/jobs" className="muted">
            กลับไปหน้างาน
          </Link>
          <h1>ข้อมูลงานนี้ใช้งานไม่ได้ชั่วคราว</h1>
          <p className="muted">หน้าตอนนี้ยังแสดงรายละเอียดงานไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
        </section>
      </main>
    );
  }

  const hasTechnicianNotes = Boolean(job.technicianNotes?.trim());
  const photoCount = job._count.photos;

  return (
    <main className="container">
      <Nav />
      <section className="card">
        <Link href="/jobs" className="muted">
          กลับไปหน้างาน
        </Link>
        <h1>รายละเอียดงาน</h1>
        <p className="muted">ข้อมูลงานจากระบบจริง</p>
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
            <dt className="muted">เวลานัด</dt>
            <dd style={{ margin: 0 }}>{formatDate(job.scheduledStart)}</dd>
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
          <div>
            <dt className="muted">ช่าง</dt>
            <dd style={{ margin: 0 }}>{job.technician?.fullName ?? 'ยังไม่ระบุช่าง'}</dd>
          </div>
        </dl>
      </section>

      <section className="card">
        <h2>สรุปหลักฐานงานช่าง</h2>
        <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
          <li>{hasTechnicianNotes ? 'มีบันทึกช่างแล้ว' : 'ยังไม่มีบันทึกช่าง'}</li>
          <li>{photoCount > 0 ? `มีรูปหน้างานแล้ว ${photoCount} รูป` : 'ยังไม่มีรูปหน้างาน'}</li>
          <li>รายการตรวจงานยังไม่ได้ถูกบันทึกลงระบบ</li>
        </ul>
      </section>
    </main>
  );
}
