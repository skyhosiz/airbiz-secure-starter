// RTE: Loads server-side data for the `/jobs` page from the existing API endpoints.
// Boundary: server fetch helpers only; must not render JSX or use browser-only APIs.
import type { JobFormOptions } from './create-job.types';
import type { Job } from './jobs-page.types';

export async function getJobs(): Promise<Job[] | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs`, { cache: 'no-store' });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

export async function getJobFormOptions(): Promise<JobFormOptions> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs/form-options`, { cache: 'no-store' });

  if (!response.ok) {
    throw new Error('โหลดข้อมูลสำหรับสร้างงานไม่สำเร็จ');
  }

  return response.json();
}
