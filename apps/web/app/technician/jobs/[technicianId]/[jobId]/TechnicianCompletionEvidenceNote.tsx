// RTE: Displays completion evidence guidance when a technician selects COMPLETED.
// Boundary: presentation-only; never blocks submit or persists checklist state.
import { getJobStatusLabel } from '../../../../shared/job-status';

type TechnicianCompletionEvidenceNoteProps = {
  hasTechnicianNotes: boolean;
  hasJobPhotos: boolean;
};

export function TechnicianCompletionEvidenceNote({
  hasTechnicianNotes,
  hasJobPhotos,
}: TechnicianCompletionEvidenceNoteProps) {
  const completedLabel = getJobStatusLabel('COMPLETED');

  return (
    <section className="technician-job-detail-helper" data-testid="technician-completion-evidence-note">
      <strong>ก่อนบันทึก{completedLabel}</strong>
      <ul className="technician-job-detail-check-list">
        <li>{hasTechnicianNotes ? 'มีโน้ตช่างแล้ว' : 'ยังไม่มีโน้ตช่าง'}</li>
        <li>{hasJobPhotos ? 'มีรูปหลักฐานแล้ว' : 'ยังไม่มีรูปหลักฐาน'}</li>
      </ul>
      <p className="muted">
        ตรวจหรือเพิ่มโน้ตช่างและอัปโหลดรูปหลักฐานก่อนส่งสถานะ{completedLabel} ถ้างานหรือหลักฐานยังไม่ชัดเจน
      </p>
      <p className="muted">ข้อความนี้เป็นคำแนะนำบนหน้าเท่านั้น ไม่ใช่ completion gate ที่ระบบบันทึกหรือบังคับ</p>
    </section>
  );
}
