// RTE: Renders server-side empty/degraded states for the `/jobs` page.
// Boundary: presentation-only; must not fetch data, hold client state, or call mutation forms.
export function JobsUnavailableState() {
  return (
    <section className="card">
      <h2>ข้อมูลงานใช้งานไม่ได้ชั่วคราว</h2>
      <p className="muted">หน้าตอนนี้ยังแสดงรายการงานไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
    </section>
  );
}

export function JobFormOptionsUnavailableState() {
  return (
    <section className="card">
      <h2>ยังสร้างงานใหม่ไม่ได้ชั่วคราว</h2>
      <p className="muted">ข้อมูลรายการงานยังแสดงได้ตามปกติ แต่ข้อมูลสำหรับฟอร์มสร้างงานยังไม่พร้อม</p>
    </section>
  );
}

export function EmptyJobsState() {
  return (
    <section className="card">
      <h2>ยังไม่มีงาน</h2>
      <p className="muted">เมื่องานถูกเพิ่มจาก API รายการจะแสดงที่นี่</p>
    </section>
  );
}
