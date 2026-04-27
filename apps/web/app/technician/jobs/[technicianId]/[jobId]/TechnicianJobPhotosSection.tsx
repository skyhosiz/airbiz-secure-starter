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
                  src={`${apiUrl}/jobs/technician/${technicianId}/${jobId}/photos/${photo.id}/file`}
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
  );
}
