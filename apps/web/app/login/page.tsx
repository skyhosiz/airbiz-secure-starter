export default function LoginPage() {
  return (
    <main className="container">
      <section className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
        <h1>เข้าสู่ระบบ</h1>
        <p className="muted">ต้นแบบหน้า login สำหรับ owner / admin / dispatcher / technician</p>
        <form>
          <div>
            <label htmlFor="email">อีเมล</label>
            <input id="email" type="email" placeholder="owner@example.com" autoComplete="username" />
          </div>
          <div>
            <label htmlFor="password">รหัสผ่าน</label>
            <input id="password" type="password" placeholder="••••••••••••" autoComplete="current-password" />
          </div>
          <button className="button" type="submit">เข้าสู่ระบบ</button>
        </form>
      </section>
    </main>
  );
}
