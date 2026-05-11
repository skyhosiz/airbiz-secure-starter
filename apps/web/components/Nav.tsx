export function Nav() {
  return (
    <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <div>
        <strong>AirBiz Secure Starter</strong>
        <div className="muted">AC Service • CRM • Jobs • Security-first</div>
      </div>
      <div style={{ display: 'flex', gap: 12 }}>
        <a href="/customers">Customers</a>
        <a href="/jobs">Jobs</a>
        <a href="/payments/review">ตรวจหลักฐานชำระเงิน</a>
        <a href="/reports/service-jobs-summary">Reports</a>
        <a href="/login">Login</a>
        <a href="/dashboard">Dashboard</a>
      </div>
    </div>
  );
}
