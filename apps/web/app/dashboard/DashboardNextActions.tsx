// RTE: Shows dashboard navigation guidance from already-loaded dashboard metrics.
// Boundary: display links only; must not fetch, mutate, or make payment decisions.
import Link from 'next/link';

type DashboardNextActionsProps = {
  activeJobCount: number;
  unassignedJobCount: number;
  totalJobCount: number;
};

export function DashboardNextActions({
  activeJobCount,
  unassignedJobCount,
  totalJobCount,
}: DashboardNextActionsProps) {
  return (
    <section className="card" data-testid="dashboard-next-actions">
      <h2>สิ่งที่ควรตรวจต่อ</h2>
      <p className="muted">
        ใช้ส่วนนี้เป็นทางลัดไปหน้าปฏิบัติงานหลัก การตรวจหลักฐานชำระเงินยังเป็นการตัดสินใจของพนักงานในหน้าใบแจ้งหนี้เท่านั้น
      </p>
      <ul>
        <li>
          <Link href="/jobs">ดูงานทั้งหมดและงานที่กำลังดำเนินการ</Link>
          <div className="muted">งานทั้งหมด {totalJobCount} รายการ · กำลังดำเนินการ {activeJobCount} รายการ</div>
        </li>
        <li>
          <Link href="/jobs">ตรวจงานที่ยังไม่ระบุช่าง</Link>
          <div className="muted">ยังไม่ระบุช่าง {unassignedJobCount} รายการ</div>
        </li>
        <li>
          <Link href="/payments/review">เปิดคิวตรวจหลักฐานชำระเงิน</Link>
          <div className="muted">ตรวจสลิปและเลขอ้างอิงก่อน Verify หรือ Reject ในหน้าใบแจ้งหนี้</div>
        </li>
        <li>
          <Link href="/invoices">ดูใบแจ้งหนี้และสถานะชำระเงิน</Link>
          <div className="muted">ตรวจ unpaid/issued invoice และประวัติการตรวจชำระเงิน</div>
        </li>
        <li>
          <Link href="/reports/service-jobs-summary">ดูรายงานสรุปงานบริการ</Link>
          <div className="muted">ใช้ดูภาพรวมตามช่วงเวลาและสถานะงานแบบ branch-scoped</div>
        </li>
      </ul>
    </section>
  );
}
