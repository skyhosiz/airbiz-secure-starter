import { AppShell } from '../../components/AppShell';
import { SummaryCards } from '../../components/SummaryCards';
import { CreateJobForm } from './CreateJobForm';
import { EmptyJobsState, JobFormOptionsUnavailableState, JobsUnavailableState } from './JobsPageStates';
import { JobsTable } from './JobsTable';
import { getJobFormOptions, getJobs } from './jobs-page.api';
import { buildJobMetrics } from './jobs-page.metrics';
import type { JobFormOptions } from './create-job.types';

export default async function JobsPage() {
  const jobs = await getJobs();
  const isJobsUnavailable = !jobs;
  let formOptions: JobFormOptions | null = null;

  if (!isJobsUnavailable) {
    try {
      formOptions = await getJobFormOptions();
    } catch {
      formOptions = null;
    }
  }

  const metrics = jobs ? buildJobMetrics(jobs) : [];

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

          {formOptions ? <CreateJobForm options={formOptions} /> : <JobFormOptionsUnavailableState />}

          {jobs.length === 0 ? <EmptyJobsState /> : <JobsTable jobs={jobs} />}
        </>
      )}
    </AppShell>
  );
}
