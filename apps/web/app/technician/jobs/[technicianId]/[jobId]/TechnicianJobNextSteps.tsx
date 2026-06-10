// RTE: Renders display-only technician job workflow guidance near the job detail header.
// Boundary: presentation-only; does not fetch, mutate, or enforce completion gates.
import { getJobStatusLabel } from '../../../../shared/job-status';

type TechnicianJobNextStepsProps = {
  isOwnTechnicianRoute: boolean;
  status: string;
  hasTechnicianNotes: boolean;
  hasJobPhotos: boolean;
};

export function TechnicianJobNextSteps({
  isOwnTechnicianRoute,
  status,
  hasTechnicianNotes,
  hasJobPhotos,
}: TechnicianJobNextStepsProps) {
  const isCompleted = status === 'COMPLETED';
  const completedLabel = getJobStatusLabel('COMPLETED');
  const evidenceSummary = [
    hasTechnicianNotes ? 'มีโน้ตช่างแล้ว' : 'ยังไม่มีโน้ตช่าง',
    hasJobPhotos ? 'มีรูปหลักฐานแล้ว' : 'ยังไม่มีรูปหลักฐาน',
  ].join(' / ');

  return (
    <section className="card technician-job-detail-card technician-job-detail-section" data-testid="technician-next-steps">
      <h2>{isCompleted ? `งาน${completedLabel}แล้ว` : 'ขั้นตอนถัดไปของงานนี้'}</h2>
      {isCompleted ? (
        <div className="technician-job-detail-helper">
          <p className="muted">งานนี้ถูกทำเครื่องหมาย{completedLabel}แล้ว</p>
          <p className="muted">
            {isOwnTechnicianRoute
              ? 'ตรวจทานโน้ตช่างและรูปหลักฐานหน้างานได้จากหน้านี้'
              : 'มุมมองตรวจทานสำหรับทีมปฏิบัติการใช้ตรวจโน้ตและรูปหลักฐานเท่านั้น'}
          </p>
          <p className="muted">ไม่มีขั้นตอนถัดไปที่ต้องทำ เว้นแต่ทีมงานขอแก้ไขข้อมูล</p>
          <p className="muted">สถานะ{completedLabel}ไม่ใช่หลักฐานการชำระเงิน และไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก</p>
        </div>
      ) : isOwnTechnicianRoute ? (
        <ol className="technician-job-detail-check-list">
          <li>ตรวจรายละเอียดงาน ลูกค้า สถานที่ และเครื่องแอร์ก่อนเริ่ม</li>
          <li>อัปเดตสถานะให้ตรงกับหน้างาน</li>
          <li>เพิ่มโน้ตช่างเมื่อพบอาการ งานที่ทำ หรือสิ่งที่ต้องติดตาม</li>
          <li>อัปโหลดรูปหลักฐานก่อน/หลัง หรือรูปปัญหาที่เกี่ยวข้อง</li>
          <li>เลือก{completedLabel}เฉพาะหลังตรวจงานและหลักฐานเรียบร้อยแล้ว</li>
        </ol>
      ) : (
        <p className="muted technician-job-detail-helper">
          หน้านี้เป็นมุมมองตรวจทานสำหรับทีมปฏิบัติการ การอัปเดตสถานะ โน้ต และรูปหลักฐานทำได้โดยช่างเจ้าของงานเท่านั้น
        </p>
      )}
      <p className="muted technician-job-detail-helper">หลักฐานตอนนี้: {evidenceSummary}</p>
      <p className="muted technician-job-detail-helper">
        รายการตรวจงานเป็นตัวช่วยแสดงผลบนหน้านี้เท่านั้น ยังไม่ใช่เงื่อนไขปิดงานที่ระบบบันทึกหรือบังคับ
      </p>
    </section>
  );
}
