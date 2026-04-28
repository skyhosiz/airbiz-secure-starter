// RTE: Renders the list of uploaded job photos on the technician job detail route.
// Boundary: presentation-only; receives already-loaded photos and must not fetch or mutate.
import { formatDate } from '../../../../shared/job-formatters';
import type { TechnicianJobDetail } from './technician-job-detail.types';

type TechnicianJobPhotosSectionProps = {
  technicianId: string;
  jobId: string;
  photos: NonNullable<TechnicianJobDetail['photos']>;
};

export function TechnicianJobPhotosSection({ technicianId, jobId, photos }: TechnicianJobPhotosSectionProps) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? process.env.API_URL ?? 'http://localhost:4000';

  return (
    <section className="card technician-job-detail-card technician-job-detail-photos">
      <h2>รูปหน้างาน</h2>
      {photos.length === 0 ? (
        <p className="muted">ยังไม่มีรูปหน้างาน</p>
      ) : (
        <ul className="technician-job-detail-photo-list">
          {photos.map((photo) => (
            <li key={photo.id} className="technician-job-detail-photo-item">
              <strong className="technician-job-detail-photo-type">{photo.photoType}</strong>
              <div className="technician-job-detail-photo-frame">
                <img
                  src={`${apiUrl}/jobs/technician/${technicianId}/${jobId}/photos/${photo.id}/file`}
                  alt={`รูปหน้างาน ${photo.photoType}`}
                  className="technician-job-detail-photo"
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
  );
}
