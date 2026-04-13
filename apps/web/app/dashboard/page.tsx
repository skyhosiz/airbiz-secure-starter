import { Nav } from '../../components/Nav';

const tiles = [
  { title: 'งานวันนี้', value: '12' },
  { title: 'รอเก็บเงิน', value: '4' },
  { title: 'เตือนล้างแอร์สัปดาห์นี้', value: '26' },
  { title: 'ลูกค้ากลับมาซ้ำ', value: '61%' },
];

export default function DashboardPage() {
  return (
    <main className="container">
      <Nav />
      <section className="grid">
        {tiles.map((item) => (
          <div className="card" key={item.title}>
            <div className="muted">{item.title}</div>
            <div style={{ fontSize: 40, fontWeight: 800 }}>{item.value}</div>
          </div>
        ))}
      </section>

      <section className="grid">
        <div className="card">
          <h2>สิ่งที่ควรทำต่อทันที</h2>
          <ol>
            <li>เชื่อม auth จริงและบังคับ MFA สำหรับ owner/admin</li>
            <li>สร้าง customer + aircon unit CRUD</li>
            <li>สร้าง job board และ technician view</li>
            <li>เชื่อม API และฐานข้อมูลผ่าน Prisma</li>
          </ol>
        </div>
        <div className="card">
          <h2>Security reminders</h2>
          <ul>
            <li>อย่าเก็บ token ไว้ใน localStorage</li>
            <li>mask เบอร์โทรในหน้าที่ไม่จำเป็น</li>
            <li>ใช้ signed URL สำหรับรูปหน้างาน</li>
            <li>log ทุกการแก้ราคา/คืนเงิน/ลบข้อมูล</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
