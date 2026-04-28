import { LoginForm } from './LoginForm';

export default function LoginPage() {
  return (
    <main className="container">
      <section className="card" style={{ maxWidth: 520, margin: '40px auto' }}>
        <h1>เข้าสู่ระบบ</h1>
        <p className="muted">ต้นแบบหน้า login สำหรับ owner / admin / dispatcher / technician</p>
        <LoginForm />
      </section>
    </main>
  );
}
