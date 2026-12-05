import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../auth/session';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { DashboardJobSections } from './DashboardJobSections';
import { DashboardNextActions } from './DashboardNextActions';
import { getDashboardSummary } from './dashboard-page.api';
import { buildDashboardMetrics } from './dashboard-summary.metrics';

function DashboardHeader() {
  return (
    <section className="page-header">
      <div className="page-header__content">
        <p className="page-header__eyebrow">Operations</p>
        <h1>Dashboard</h1>
        <p className="page-header__subtitle">สรุปภาพรวมงานแบบ read-only จากข้อมูลจริงของระบบ</p>
      </div>
      <div className="page-header__actions">
        <p className="muted">GET /jobs/dashboard-summary</p>
      </div>
    </section>
  );
}

export default async function DashboardPage() {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/dashboard');
  }

  const result = await loadDashboard();

  if (!result.ok) {
    return (
      <AppShell>
        <DashboardHeader />
        <section className="card">
          <h2>ยังโหลด dashboard ไม่สำเร็จ</h2>
          <p className="muted">หน้า /jobs ยังใช้ดูข้อมูลงานได้ตามปกติ</p>
          <p className="muted">สาเหตุล่าสุด: {result.message}</p>
          <p>
            <Link href="/jobs">ไปที่หน้ารายการงาน</Link>
          </p>
        </section>
      </AppShell>
    );
  }

  const { summary, metrics } = result;
  return (
    <AppShell>
      <DashboardHeader />
      <SummaryCards items={metrics} />
      <DashboardNextActions
        activeJobCount={summary.activeJobCount}
        unassignedJobCount={summary.unassignedJobCount}
        totalJobCount={summary.totalJobs}
      />
      <DashboardJobSections summary={summary} />
    </AppShell>
  );
}

async function loadDashboard() {
  try {
    const summary = await getDashboardSummary();
    return { ok: true as const, summary, metrics: buildDashboardMetrics(summary) };
  } catch (error) {
    const message = error instanceof Error ? error.message : 'เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ';
    return { ok: false as const, message };
  }
}
