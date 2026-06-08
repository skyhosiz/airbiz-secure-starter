import { Nav } from '../components/Nav';

export default function HomePage() {
  return (
    <main className="container">
      <Nav />
      <section className="card">
        <h1>ระบบปฏิบัติงานบริการแอร์สำหรับทีมภายใน</h1>
        <p className="muted">
          ใช้เตรียม workflow ลูกค้า ที่อยู่บริการ งาน ใบแจ้งหนี้ และหลักฐานชำระเงินใน local/dev MVP เท่านั้น
          ยังไม่ใช่ระบบ production และยังไม่เปิดใช้การส่ง LINE จริงหรือข้อมูลลูกค้าจริง
        </p>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <a className="button" href="/dashboard">เปิดภาพรวมงาน</a>
          <a className="button" href="/login">เข้าสู่ระบบ</a>
        </div>
      </section>
      <div className="grid">
        <div className="card"><h3>ข้อมูลลูกค้า</h3><p className="muted">บันทึกลูกค้า ที่อยู่บริการ และประวัติเครื่องแอร์แบบเป็นระบบ</p></div>
        <div className="card"><h3>งานบริการ</h3><p className="muted">วางคิวงาน มอบหมายช่าง และติดตามสถานะงานในสาขา</p></div>
        <div className="card"><h3>ความปลอดภัยและหลักฐาน</h3><p className="muted">มีพื้นฐานสิทธิ์ผู้ใช้ audit log และการตรวจหลักฐานแบบพนักงานยืนยันเอง</p></div>
      </div>
    </main>
  );
}
