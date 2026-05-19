// RTE: Explains how staff should use service job report metrics.
// Boundary: display-only guidance; no report aggregation or payment decision behavior.
import Link from 'next/link';

export function ServiceJobsReportNextActions() {
  return (
    <section className="card" data-testid="service-jobs-report-next-actions">
      <h2>แนวทางอ่านรายงานและขั้นตอนถัดไป</h2>
      <p className="muted">
        รายงานนี้ใช้ดูภาระงานและสถานะปฏิบัติการเท่านั้น สถานะชำระเงินต้องตรวจผ่านหน้าใบแจ้งหนี้หรือคิวตรวจหลักฐานชำระเงิน
      </p>
      <ul>
        <li>
          <strong>SCHEDULED</strong>
          <div className="muted">ตรวจตารางนัดหมายและการมอบหมายช่างก่อนติดตามหน้างาน</div>
        </li>
        <li>
          <strong>EN_ROUTE / IN_PROGRESS</strong>
          <div className="muted">เปิด job detail เพื่อติดตามสถานะงาน โน้ตช่าง และรูปหลักฐานหน้างาน</div>
        </li>
        <li>
          <strong>COMPLETED</strong>
          <div className="muted">
            COMPLETED เป็นสถานะงาน ไม่ใช่หลักฐานการชำระเงิน และไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก
          </div>
        </li>
        <li>
          <Link href="/jobs">ตรวจงานที่ยังไม่ระบุช่าง</Link>
          <div className="muted">งานที่ยังไม่มีช่างควรถูกตรวจในหน้ารายการงานก่อนการติดตามภาคสนาม</div>
        </li>
        <li>
          <Link href="/payments/review">เปิดคิวตรวจหลักฐานชำระเงิน</Link>
          <div className="muted">ตรวจชำระเงินผ่านหน้าใบแจ้งหนี้หรือคิวตรวจหลักฐานชำระเงินเท่านั้น</div>
        </li>
      </ul>
    </section>
  );
}
