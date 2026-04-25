import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../../../../components/AppShell';
import { TechnicianJobNotesForm } from './TechnicianJobNotesForm';
import { TechnicianJobPhotoUploadForm } from './TechnicianJobPhotoUploadForm';
import { TechnicianJobStatusForm } from './TechnicianJobStatusForm';

type TechnicianJobDetailPageProps = {
  params: Promise<{
    technicianId: string;
    jobId: string;
  }>;
};

type TechnicianJobDetail = {
  id: string;
  status: string;
  serviceType: string;
  scheduledStart: string;
  scheduledEnd: string | null;
  problemSummary: string | null;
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
  };
  photos?: Array<{
    id: string;
    objectKey: string;
    photoType: string;
    createdAt: string;
  }>;
};

async function getTechnicianJobDetail(
  technicianId: string,
  jobId: string,
): Promise<TechnicianJobDetail | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}`, { cache: 'no-store' });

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

function formatAirconUnit(unit: TechnicianJobDetail['airconUnit']) {
  if (!unit) {
    return 'ยังไม่ระบุเครื่องแอร์';
  }

  const name = [unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || 'ไม่ระบุรุ่น';
  return unit.btu ? `${name} (${unit.btu} BTU)` : name;
}

export default async function TechnicianJobDetailPage({ params }: TechnicianJobDetailPageProps) {
  const { technicianId, jobId } = await params;
  const job = await getTechnicianJobDetail(technicianId, jobId);

  if (!job) {
    notFound();
  }

  if (job === 'unavailable') {
    return (
      <AppShell>
        <section className="card">
          <Link href={`/technician/jobs/${technicianId}`} className="muted">
            กลับไปหน้างานของช่าง
          </Link>
          <h1>ข้อมูลงานนี้ใช้งานไม่ได้ชั่วคราว</h1>
          <p className="muted">หน้าตอนนี้ยังแสดงรายละเอียดงานนี้ไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
        </section>
      </AppShell>
    );
  }

  const photos = job.photos ?? [];
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:4000';
  const hasTechnicianNotes = Boolean(job.technicianNotes?.trim());
  const hasJobPhotos = photos.length > 0;

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Technician</p>
          <h1>รายละเอียดงาน</h1>
          <p className="page-header__subtitle">งานของ {job.technician.fullName}</p>
        </div>
        <div className="page-header__actions">
          <Link href={`/technician/jobs/${technicianId}`} className="muted">
            กลับไปหน้างานของช่าง
          </Link>
        </div>
      </section>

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

      <TechnicianJobStatusForm technicianId={technicianId} jobId={job.id} currentStatus={job.status} />

      <section className="card">
        <h2>สรุปปัญหา</h2>
        <p>{job.problemSummary ?? 'ยังไม่มีสรุปปัญหา'}</p>
      </section>

      <section className="card">
        <h2>โน้ตช่างล่าสุด</h2>
        <p>{job.technicianNotes ?? 'ยังไม่มีบันทึกจากช่าง'}</p>
      </section>

      <TechnicianJobNotesForm technicianId={technicianId} jobId={job.id} initialNotes={job.technicianNotes} />

      <section className="card">
        <h2>รูปหน้างาน</h2>
        {photos.length === 0 ? (
          <p className="muted">ยังไม่มีรูปหน้างาน</p>
        ) : (
          <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
            {photos.map((photo) => (
              <li key={photo.id}>
                <strong>{photo.photoType}</strong>
                <div style={{ marginTop: '8px' }}>
                  <img
                    src={`${apiUrl}/jobs/technician/${technicianId}/${job.id}/photos/${photo.id}/file`}
                    alt={`รูปหน้างาน ${photo.photoType}`}
                    style={{ borderRadius: '8px', maxWidth: '100%', width: '100%' }}
                  />
                </div>
                <div className="muted">รหัสไฟล์: {photo.objectKey}</div>
                <div className="muted">บันทึกเมื่อ: {formatDate(photo.createdAt)}</div>
                <div className="muted">ถ้าเปิดรูปไม่ได้ ให้ใช้รหัสไฟล์นี้ตรวจสอบใน dev storage</div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <TechnicianJobPhotoUploadForm technicianId={technicianId} jobId={job.id} />

      <section className="card">
        <h2>สรุปหลักฐานก่อนปิดงาน</h2>
        <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
          <li>{hasTechnicianNotes ? 'มีโน้ตช่างแล้ว' : 'ยังไม่มีโน้ตช่าง'}</li>
          <li>{hasJobPhotos ? 'มีรูปหน้างานแล้ว' : 'ยังไม่มีรูปหน้างาน'}</li>
          <li>รายการตรวจงานตอนนี้เป็นตัวช่วยบนหน้านี้เท่านั้น และยังไม่ถูกบันทึกลงระบบ</li>
        </ul>
      </section>

      <section className="card">
        <h2>รายการตรวจงาน (ยังไม่บันทึก)</h2>
        <p className="muted">ใช้เป็นตัวช่วยตรวจงานหน้างานเท่านั้น ระบบยังไม่บันทึกรายการนี้</p>
        <ul style={{ marginBottom: 0, paddingLeft: '20px' }}>
          <li>ตรวจสภาพพื้นที่และแจ้งลูกค้าก่อนเริ่มงาน</li>
          <li>ตรวจไฟเข้าเครื่องและอุปกรณ์ควบคุม</li>
          <li>ตรวจแผ่นกรอง คอยล์เย็น และทางน้ำทิ้ง</li>
          <li>ทดสอบความเย็น เสียง และการทำงานหลังบริการ</li>
          <li>เก็บพื้นที่ทำงานและแจ้งผลให้ลูกค้าทราบ</li>
        </ul>
      </section>
    </AppShell>
  );
}
