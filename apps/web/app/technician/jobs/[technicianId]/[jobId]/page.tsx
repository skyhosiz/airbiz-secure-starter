// RTE: Orchestrates server data fetching and layout for the technician job detail route.
// Boundary: server component route handler; orchestrates fetch and layout but delegates rendering.
import Link from 'next/link';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { AppShell } from '../../../../../components/AppShell';
import { getCurrentAuthIdentity } from '../../../../auth/session';
import { TechnicianJobDegradedState } from './TechnicianJobDegradedState';
import { TechnicianJobEvidenceChecklist } from './TechnicianJobEvidenceChecklist';
import { TechnicianJobInfoCard } from './TechnicianJobInfoCard';
import { TechnicianJobNextSteps } from './TechnicianJobNextSteps';
import { TechnicianJobNotesForm } from './TechnicianJobNotesForm';
import { TechnicianJobPhotoUploadForm } from './TechnicianJobPhotoUploadForm';
import { TechnicianJobPhotosSection } from './TechnicianJobPhotosSection';
import { TechnicianJobStatusForm } from './TechnicianJobStatusForm';
import { getTechnicianJobDetail } from './technician-job-detail.api';

type TechnicianJobDetailPageProps = {
  params: Promise<{
    technicianId: string;
    jobId: string;
  }>;
};

const TECHNICIAN_READ_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);

function canReadTechnicianRoute(role: string, userId: string, technicianId: string) {
  return TECHNICIAN_READ_ROLES.has(role) || (role === 'TECHNICIAN' && userId === technicianId);
}

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

export default async function TechnicianJobDetailPage({ params }: TechnicianJobDetailPageProps) {
  const { technicianId, jobId } = await params;
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect(`/login?redirectTo=/technician/jobs/${technicianId}/${jobId}`);
  }

  if (!canReadTechnicianRoute(identity.role, identity.id, technicianId)) {
    return (
      <AppShell>
        <section className="card">
          <Link href={`/technician/jobs/${technicianId}`} className="muted">
            กลับไปหน้างานของช่าง
          </Link>
          <h1>ไม่มีสิทธิ์เข้าถึงรายละเอียดงานช่าง</h1>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูงานช่างรายการนี้ โปรดตรวจสอบบทบาทหรือการมอบหมายงาน</p>
        </section>
      </AppShell>
    );
  }

  const isOwnTechnicianRoute = identity.role === 'TECHNICIAN' && identity.id === technicianId;
  const job = await getTechnicianJobDetail(technicianId, jobId, await getCookieHeader());

  if (!job) {
    notFound();
  }

  if (job === 'unavailable') {
    return (
      <AppShell>
        <TechnicianJobDegradedState technicianId={technicianId} />
      </AppShell>
    );
  }

  const photos = job.photos ?? [];
  const hasTechnicianNotes = Boolean(job.technicianNotes?.trim());
  const hasJobPhotos = photos.length > 0;

  return (
    <AppShell>
      <section className="page-header technician-job-detail-header">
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

      <TechnicianJobInfoCard job={job} />
      <TechnicianJobNextSteps
        isOwnTechnicianRoute={isOwnTechnicianRoute}
        status={job.status}
        hasTechnicianNotes={hasTechnicianNotes}
        hasJobPhotos={hasJobPhotos}
      />

      {isOwnTechnicianRoute ? (
        <TechnicianJobStatusForm technicianId={technicianId} jobId={job.id} currentStatus={job.status} hasTechnicianNotes={hasTechnicianNotes} hasJobPhotos={hasJobPhotos} />
      ) : null}

      <section className="card technician-job-detail-card technician-job-detail-section">
        <h2>สรุปปัญหา</h2>
        <p className="technician-job-detail-body">{job.problemSummary ?? 'ยังไม่มีสรุปปัญหา'}</p>
      </section>

      <section className="card technician-job-detail-card technician-job-detail-section">
        <h2>โน้ตช่างล่าสุด</h2>
        <p className="technician-job-detail-body">{job.technicianNotes ?? 'ยังไม่มีบันทึกจากช่าง'}</p>
      </section>

      {isOwnTechnicianRoute ? (
        <TechnicianJobNotesForm technicianId={technicianId} jobId={job.id} initialNotes={job.technicianNotes} />
      ) : null}

      <TechnicianJobPhotosSection technicianId={technicianId} jobId={job.id} photos={photos} />

      {isOwnTechnicianRoute ? <TechnicianJobPhotoUploadForm technicianId={technicianId} jobId={job.id} /> : null}

      <TechnicianJobEvidenceChecklist status={job.status} hasTechnicianNotes={hasTechnicianNotes} hasJobPhotos={hasJobPhotos} />
    </AppShell>
  );
}
