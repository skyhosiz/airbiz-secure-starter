// RTE: Explains the next safe staff action for a job detail view.
// Boundary: display-only; must not mutate jobs, invoices, assignments, or payment state.
import type { StaffInvoice } from '../../invoices/invoices.api';
import { getJobStatusLabel } from '../../shared/job-status';

type JobOperationalNextActionProps = {
  status: string;
  technician: { fullName: string } | null;
  jobInvoice: StaffInvoice | null | 'unavailable';
  canCreateInvoice: boolean;
  hasTechnicianNotes: boolean;
  photoCount: number;
};

function getEvidenceText(hasTechnicianNotes: boolean, photoCount: number) {
  const notesText = hasTechnicianNotes ? 'มีโน้ตช่างแล้ว' : 'ยังไม่มีโน้ตช่าง';
  const photosText = photoCount > 0 ? `มีรูปหลักฐานหน้างาน ${photoCount} รูป` : 'ยังไม่มีรูปหลักฐานหน้างาน';

  return `${notesText} / ${photosText}`;
}

export function JobOperationalNextAction({
  status,
  technician,
  jobInvoice,
  canCreateInvoice,
  hasTechnicianNotes,
  photoCount,
}: JobOperationalNextActionProps) {
  const isCompleted = status === 'COMPLETED';
  const completedLabel = getJobStatusLabel('COMPLETED');
  const evidenceText = getEvidenceText(hasTechnicianNotes, photoCount);

  if (!technician) {
    return (
      <section className="card" data-testid="job-operational-next-action">
        <h2>ขั้นตอนปฏิบัติการถัดไป</h2>
        <p className="muted">งานนี้ยังไม่มีช่างที่รับผิดชอบ</p>
        <p className="muted">ควรจัดการการมอบหมายช่างก่อนติดตามหน้างานหรือประสานงานภาคสนาม</p>
        <p className="muted">หน้านี้ยังไม่รองรับการเปลี่ยนช่างโดยตรง ให้ใช้ flow assignment ที่ทีมกำหนดไว้</p>
      </section>
    );
  }

  if (!isCompleted) {
    return (
      <section className="card" data-testid="job-operational-next-action">
        <h2>ขั้นตอนปฏิบัติการถัดไป</h2>
        <p className="muted">ติดตามสถานะงานของช่าง โน้ตช่าง และรูปหลักฐานหน้างานจากรายละเอียดงานนี้</p>
        <p className="muted">ช่างที่รับผิดชอบ: {technician.fullName}</p>
        <p className="muted">หลักฐานตอนนี้: {evidenceText}</p>
      </section>
    );
  }

  return (
    <section className="card" data-testid="job-operational-next-action">
      <h2>ขั้นตอนปฏิบัติการถัดไป</h2>
      <p className="muted">งานนี้ถูกทำเครื่องหมาย{completedLabel}แล้ว</p>
      <p className="muted">ตรวจทานสถานะงาน โน้ตช่าง และรูปหลักฐานหน้างานจากหน้านี้</p>
      <p className="muted">หลักฐานตอนนี้: {evidenceText}</p>
      {jobInvoice === 'unavailable' ? (
        <p className="muted">สถานะใบแจ้งหนี้ยังโหลดไม่ได้ โปรดลองใหม่เมื่อ API พร้อม</p>
      ) : jobInvoice ? (
        <p className="muted">มีใบแจ้งหนี้แล้ว เปิดใบแจ้งหนี้จากส่วน Invoice ด้านล่างเพื่อตรวจ billing และ payment review</p>
      ) : canCreateInvoice ? (
        <p className="muted">สร้างใบแจ้งหนี้จากส่วน Invoice ด้านล่างเพื่อเริ่ม billing flow</p>
      ) : (
        <p className="muted">การสร้างใบแจ้งหนี้ต้องให้ Owner หรือ Admin ดำเนินการ</p>
      )}
      <p className="muted">
        สถานะ{completedLabel}ไม่ใช่หลักฐานการชำระเงิน ไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก และการชำระเงินยังต้องผ่านใบแจ้งหนี้และ manual payment review
      </p>
    </section>
  );
}
