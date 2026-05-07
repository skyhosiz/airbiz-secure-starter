// RTE: Renders the branch-scoped service jobs summary report for dispatcher operations.
// Boundary: SSR page and filter form only; report aggregation stays in the API and this page must not add exports or charts.
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { AppShell } from '../../../components/AppShell';
import { SummaryCards } from '../../../components/SummaryCards';
import { getCurrentAuthIdentity } from '../../auth/session';
import { JOB_STATUSES } from '../../shared/job-status';

type ReportStatus = (typeof JOB_STATUSES)[number];

type ServiceJobsSummary = {
  range: {
    from: string;
    to: string;
  };
  totalJobs: number;
  byStatus: Record<ReportStatus, number>;
  assignedJobs: number;
  unassignedJobs: number;
  completedJobs: number;
  cancelledJobs: number;
  upcomingJobs: number;
};

type ReportsPageProps = {
  searchParams?: Promise<{
    from?: string;
    to?: string;
    status?: string;
  }>;
};

const REPORT_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);

function canAccessReports(role: string) {
  return REPORT_ALLOWED_ROLES.has(role);
}

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

function isReportStatus(value: string | undefined): value is ReportStatus {
  return typeof value === 'string' && JOB_STATUSES.includes(value as ReportStatus);
}

function buildReportQuery(searchParams: { from?: string; to?: string; status?: string }) {
  const query = new URLSearchParams();

  if (searchParams.from) {
    query.set('from', searchParams.from);
  }

  if (searchParams.to) {
    query.set('to', searchParams.to);
  }

  if (isReportStatus(searchParams.status)) {
    query.set('status', searchParams.status);
  }

  return query.toString();
}

async function getServiceJobsSummary(searchParams: { from?: string; to?: string; status?: string }) {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const query = buildReportQuery(searchParams);
  const response = await fetch(`${apiUrl}/reports/service-jobs-summary${query ? `?${query}` : ''}`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    return null;
  }

  return response.json() as Promise<ServiceJobsSummary>;
}

function buildMetrics(summary: ServiceJobsSummary) {
  return [
    { title: 'งานทั้งหมด', value: summary.totalJobs },
    ...JOB_STATUSES.map((status) => ({ title: status, value: summary.byStatus[status] })),
    { title: 'มีช่างแล้ว', value: summary.assignedJobs },
    { title: 'ยังไม่ระบุช่าง', value: summary.unassignedJobs },
    { title: 'งานที่กำลังจะถึง', value: summary.upcomingJobs },
  ];
}

export default async function ServiceJobsSummaryPage({ searchParams }: ReportsPageProps) {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/reports/service-jobs-summary');
  }

  if (!canAccessReports(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Reports</p>
            <h1>Service Jobs Summary</h1>
            <p className="page-header__subtitle">รายงานงานบริการแบบ read-only ตามสิทธิ์ของบัญชีปัจจุบัน</p>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงรายงาน</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูรายงานสรุปงานบริการ</p>
        </section>
      </AppShell>
    );
  }

  const resolvedSearchParams = (await searchParams) ?? {};
  const statusValue = isReportStatus(resolvedSearchParams.status) ? resolvedSearchParams.status : '';
  const summary = await getServiceJobsSummary(resolvedSearchParams);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Reports</p>
          <h1>Service Jobs Summary</h1>
          <p className="page-header__subtitle">รายงานสรุปงานบริการแบบ read-only เฉพาะสาขาจาก session ปัจจุบัน</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /reports/service-jobs-summary</p>
        </div>
      </section>

      <section className="card">
        <h2>ตัวกรองรายงาน</h2>
        <p className="muted">Branch scope: {identity.branchId}</p>
        <form className="grid" action="/reports/service-jobs-summary">
          <label>
            From
            <input name="from" type="date" defaultValue={resolvedSearchParams.from ?? ''} />
          </label>
          <label>
            To
            <input name="to" type="date" defaultValue={resolvedSearchParams.to ?? ''} />
          </label>
          <label>
            Status
            <select name="status" defaultValue={statusValue}>
              <option value="">All statuses</option>
              {JOB_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </label>
          <div>
            <button type="submit">Apply filters</button>
          </div>
        </form>
      </section>

      {!summary ? (
        <section className="card">
          <h2>ยังโหลดรายงานไม่ได้</h2>
          <p className="muted">ตรวจช่วงวันที่และลองใหม่อีกครั้งเมื่อ API พร้อมใช้งาน</p>
        </section>
      ) : (
        <>
          <section className="card">
            <h2>ช่วงข้อมูล</h2>
            <p className="muted">
              นับจาก scheduledStart ตั้งแต่ {summary.range.from} ถึง {summary.range.to} โดยใช้ inclusive start และ
              exclusive end
            </p>
          </section>

          <SummaryCards items={buildMetrics(summary)} />

          <section className="card jobs-table-card">
            <h2>Breakdown by status</h2>
            <table className="jobs-table">
              <thead>
                <tr>
                  <th className="jobs-table__header">Status</th>
                  <th className="jobs-table__header">Jobs</th>
                </tr>
              </thead>
              <tbody>
                {JOB_STATUSES.map((status) => (
                  <tr key={status}>
                    <td className="jobs-table__cell">{status}</td>
                    <td className="jobs-table__cell">{summary.byStatus[status]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </AppShell>
  );
}
