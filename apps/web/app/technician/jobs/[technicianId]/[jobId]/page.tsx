// RTE: Orchestrates server data fetching and layout for the technician job detail route.
// Boundary: server component route handler; orchestrates fetch and layout but delegates rendering.
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AppShell } from '../../../../../components/AppShell';
import { TechnicianJobDegradedState } from './TechnicianJobDegradedState';
import { TechnicianJobEvidenceChecklist } from './TechnicianJobEvidenceChecklist';
import { TechnicianJobInfoCard } from './TechnicianJobInfoCard';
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

export default async function TechnicianJobDetailPage({ params }: TechnicianJobDetailPageProps) {
  const { technicianId, jobId } = await params;
  const job = await getTechnicianJobDetail(technicianId, jobId);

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

      <TechnicianJobStatusForm technicianId={technicianId} jobId={job.id} currentStatus={job.status} />

      <section className="card technician-job-detail-card technician-job-detail-section">
        <h2>สรุปปัญหา</h2>
        <p className="technician-job-detail-body">{job.problemSummary ?? 'ยังไม่มีสรุปปัญหา'}</p>
      </section>

      <section className="card technician-job-detail-card technician-job-detail-section">
        <h2>โน้ตช่างล่าสุด</h2>
        <p className="technician-job-detail-body">{job.technicianNotes ?? 'ยังไม่มีบันทึกจากช่าง'}</p>
      </section>

      <TechnicianJobNotesForm technicianId={technicianId} jobId={job.id} initialNotes={job.technicianNotes} />

      <TechnicianJobPhotosSection technicianId={technicianId} jobId={job.id} photos={photos} />

      <TechnicianJobPhotoUploadForm technicianId={technicianId} jobId={job.id} />

      <TechnicianJobEvidenceChecklist hasTechnicianNotes={hasTechnicianNotes} hasJobPhotos={hasJobPhotos} />
    </AppShell>
  );
}
