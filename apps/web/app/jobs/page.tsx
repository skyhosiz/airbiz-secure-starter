import { redirect } from 'next/navigation';
import { getCurrentAuthIdentity } from '../auth/session';
import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { CreateJobForm } from './CreateJobForm';
import { EmptyJobsState, JobFormOptionsUnavailableState, JobsUnavailableState } from './JobsPageStates';
import { JobsTable } from './JobsTable';
import { parseCreateJobPrefill } from './create-job-prefill';
import { getJobFormBootstrap, getJobsListSummary } from './jobs-page.api';
import { buildJobMetrics } from './jobs-page.metrics';
import type { JobFormBootstrap } from './create-job.types';

const JOBS_ALLOWED_ROLES = new Set(['OWNER', 'ADMIN', 'DISPATCHER']);
type JobsPageProps = { searchParams?: Promise<Record<string, string | string[] | undefined>> };

export default async function JobsPage({ searchParams }: JobsPageProps) {
  const identity = await getCurrentAuthIdentity();

  if (!identity) {
    redirect('/login?redirectTo=/jobs');
  }

  if (!JOBS_ALLOWED_ROLES.has(identity.role)) {
    return (
      <AppShell>
        <section className="page-header">
          <div className="page-header__content">
            <p className="page-header__eyebrow">Dispatch</p>
            <h1>งาน</h1>
            <p className="page-header__subtitle">รายการงานจากระบบจริง</p>
          </div>
          <div className="page-header__actions">
            <p className="muted">GET /jobs</p>
          </div>
        </section>

        <section className="card">
          <h2>ไม่มีสิทธิ์เข้าถึงหน้างาน</h2>
          <p className="muted">บัญชีนี้ยังไม่มีสิทธิ์ดูและจัดการรายการงาน Dispatch</p>
        </section>
      </AppShell>
    );
  }

  const summary = await getJobsListSummary();
  const isJobsUnavailable = !summary;
  let formBootstrap: JobFormBootstrap | null = null;

  if (!isJobsUnavailable) {
    try {
      formBootstrap = await getJobFormBootstrap();
    } catch {
      formBootstrap = null;
    }
  }

  const metrics = summary ? buildJobMetrics(summary) : [];
  const initialPrefill = parseCreateJobPrefill(await searchParams);

  return (
    <AppShell>
      <section className="page-header">
        <div className="page-header__content">
          <p className="page-header__eyebrow">Dispatch</p>
          <h1>งาน</h1>
          <p className="page-header__subtitle">รายการงานจากระบบจริง</p>
        </div>
        <div className="page-header__actions">
          <p className="muted">GET /jobs</p>
        </div>
      </section>

      {isJobsUnavailable ? (
        <JobsUnavailableState />
      ) : (
        <>
          <SummaryCards items={metrics} />

          {formBootstrap ? <CreateJobForm bootstrap={formBootstrap} initialPrefill={initialPrefill} /> : <JobFormOptionsUnavailableState />}

          <section className="card">
            <h2>รายการงานล่าสุด</h2>
            <p className="muted">
              ตารางแสดงงานสูงสุด {summary.rowLimit} รายการแรก ส่วนสรุปด้านบนนับงานทั้งหมดในสาขานี้
            </p>
          </section>

          {summary.jobs.length === 0 ? <EmptyJobsState /> : <JobsTable jobs={summary.jobs} />}
        </>
      )}
    </AppShell>
  );
}
