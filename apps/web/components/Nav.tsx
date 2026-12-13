import Link from 'next/link';

export function Nav() {
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <strong>AirBiz Secure Starter</strong>
        <div className="muted">พื้นที่ปฏิบัติงานบริการแอร์สำหรับทีมภายใน</div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <Link href="/customers" prefetch={false}>ลูกค้า</Link>
        <Link href="/jobs" prefetch={false}>งานบริการ</Link>
        <Link href="/payments/review" prefetch={false}>ตรวจหลักฐานชำระเงิน</Link>
        <Link href="/reports/service-jobs-summary" prefetch={false}>รายงาน</Link>
        <Link href="/login" prefetch={false}>เข้าสู่ระบบ</Link>
        <Link href="/dashboard" prefetch={false}>ภาพรวม</Link>
      </div>
    </div>
  );
}
