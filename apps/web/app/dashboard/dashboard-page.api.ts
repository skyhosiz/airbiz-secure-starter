// RTE: Loads bounded server-side summary data for the `/dashboard` page.
// Boundary: server fetch helper only; must not render JSX or use browser-only APIs.
import { cookies } from 'next/headers';
import type { DashboardSummary } from './dashboard-summary.types';

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs/dashboard-summary`, {
    cache: 'no-store',
    headers: {
      Cookie: await getCookieHeader(),
    },
  });

  if (!response.ok) {
    throw new Error('โหลด dashboard summary ไม่สำเร็จ');
  }

  return response.json();
}
