export function Nav() {
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <strong>AirBiz Secure Starter</strong>
        <div className="muted">พื้นที่ปฏิบัติงานบริการแอร์สำหรับทีมภายใน</div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <a href="/customers">ลูกค้า</a>
        <a href="/jobs">งานบริการ</a>
        <a href="/payments/review">ตรวจหลักฐานชำระเงิน</a>
        <a href="/reports/service-jobs-summary">รายงาน</a>
        <a href="/login">เข้าสู่ระบบ</a>
        <a href="/dashboard">ภาพรวม</a>
      </div>
    </div>
  );
}
