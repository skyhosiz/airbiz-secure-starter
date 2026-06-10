// RTE: Renders the closing evidence summary and manual checklist on the technician job detail route.
// Boundary: presentation-only; receives derived state and must not fetch or mutate data.
import { getJobStatusLabel } from '../../../../shared/job-status';

type TechnicianJobEvidenceChecklistProps = {
  status: string;
  hasTechnicianNotes: boolean;
  hasJobPhotos: boolean;
};

export function TechnicianJobEvidenceChecklist({
  status,
  hasTechnicianNotes,
  hasJobPhotos,
}: TechnicianJobEvidenceChecklistProps) {
  const isCompleted = status === 'COMPLETED';
  const completedLabel = getJobStatusLabel('COMPLETED');

  return (
    <>
      <section className="card technician-job-detail-card technician-job-detail-evidence">
        <h2>{isCompleted ? 'สรุปหลักฐานหลังปิดงาน' : 'สรุปหลักฐานก่อนปิดงาน'}</h2>
        {isCompleted ? (
          <p className="muted technician-job-detail-helper">
            ใช้เพื่อตรวจทานหลักฐานหลังงานถูกทำเครื่องหมาย{completedLabel}เท่านั้น ไม่ใช่หลักฐานการชำระเงินหรือการตรวจรับภายนอก
          </p>
        ) : null}
        <ul className="technician-job-detail-check-list">
          <li>{hasTechnicianNotes ? 'มีโน้ตช่างแล้ว' : 'ยังไม่มีโน้ตช่าง'}</li>
          <li>{hasJobPhotos ? 'มีรูปหน้างานแล้ว' : 'ยังไม่มีรูปหน้างาน'}</li>
          <li>รายการตรวจงานตอนนี้เป็นตัวช่วยบนหน้านี้เท่านั้น และยังไม่ถูกบันทึกลงระบบ</li>
        </ul>
      </section>

      <section className="card technician-job-detail-card technician-job-detail-checklist">
        <h2>รายการตรวจงาน (ยังไม่บันทึก)</h2>
        <p className="muted technician-job-detail-helper">ใช้เป็นตัวช่วยตรวจงานหน้างานเท่านั้น ระบบยังไม่บันทึกรายการนี้</p>
        <ul className="technician-job-detail-check-list">
          <li>ตรวจสภาพพื้นที่และแจ้งลูกค้าก่อนเริ่มงาน</li>
          <li>ตรวจไฟเข้าเครื่องและอุปกรณ์ควบคุม</li>
          <li>ตรวจแผ่นกรอง คอยล์เย็น และทางน้ำทิ้ง</li>
          <li>ทดสอบความเย็น เสียง และการทำงานหลังบริการ</li>
          <li>เก็บพื้นที่ทำงานและแจ้งผลให้ลูกค้าทราบ</li>
        </ul>
      </section>
    </>
  );
}
