// RTE: Loads server-side data for the `/jobs` page from bounded API endpoints.
// Boundary: server fetch helpers only; must not render JSX or use browser-only APIs.
import { cookies } from 'next/headers';
import type { JobFormBootstrap } from './create-job.types';
import type { JobsListSummary } from './jobs-page.types';

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

export async function getJobsListSummary(): Promise<JobsListSummary | null> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/list-summary`, {
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
      },
    });

    if (!response.ok) {
      return null;
    }

    return response.json();
  } catch {
    return null;
  }
}

export async function getJobFormBootstrap(): Promise<JobFormBootstrap> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs/form-options/bootstrap`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลดข้อมูลสำหรับสร้างงานไม่สำเร็จ');
  }

  return response.json();
}
