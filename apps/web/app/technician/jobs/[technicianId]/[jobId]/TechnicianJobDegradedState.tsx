// RTE: Renders the fallback UI when technician job detail data is unavailable.
// Boundary: presentation-only; does not attempt recovery or data fetching.
import Link from 'next/link';

type TechnicianJobDegradedStateProps = {
  technicianId: string;
};

export function TechnicianJobDegradedState({ technicianId }: TechnicianJobDegradedStateProps) {
  return (
    <section className="card">
      <Link href={`/technician/jobs/${technicianId}`} className="muted">
        กลับไปหน้างานของช่าง
      </Link>
      <h1>ข้อมูลงานนี้ใช้งานไม่ได้ชั่วคราว</h1>
      <p className="muted">หน้าตอนนี้ยังแสดงรายละเอียดงานนี้ไม่ได้ โปรดลองใหม่อีกครั้งเมื่อข้อมูลพร้อม</p>
    </section>
  );
}
