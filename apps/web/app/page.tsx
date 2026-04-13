import { Nav } from '../components/Nav';

export default function HomePage() {
  return (
    <main className="container">
      <Nav />
      <section className="card">
        <h1>ระบบบริหารงานช่างแอร์แบบ security-first</h1>
        <p className="muted">
          ใช้สำหรับจัดการลูกค้า ประวัติเครื่อง นัดหมาย ใบงาน ใบเสนอราคา ใบแจ้งหนี้ การชำระเงิน และการแจ้งเตือนผ่าน LINE
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a className="button" href="/dashboard">เปิด dashboard</a>
          <a className="button" href="/login">ทดสอบหน้า login</a>
        </div>
      </section>
      <div className="grid">
        <div className="card"><h3>CRM ลูกค้า</h3><p className="muted">ลูกค้า ที่อยู่ ประวัติงาน และเครื่องแอร์แยกรายเครื่อง</p></div>
        <div className="card"><h3>Dispatch</h3><p className="muted">จัดคิวงานตามวัน เวลา พื้นที่ และช่างที่รับผิดชอบ</p></div>
        <div className="card"><h3>Security</h3><p className="muted">MFA, RBAC, Audit Log, Validation, Signed URL</p></div>
      </div>
    </main>
  );
}
