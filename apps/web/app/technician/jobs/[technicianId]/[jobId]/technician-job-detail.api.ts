// RTE: Loads server-side job detail data for the technician job detail route.
// Boundary: server fetch helper only; must not render JSX or use browser-only APIs.
import type { TechnicianJobDetail } from './technician-job-detail.types';

export async function getTechnicianJobDetail(
  technicianId: string,
  jobId: string,
  cookieHeader: string,
): Promise<TechnicianJobDetail | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}`, {
      cache: 'no-store',
      headers: {
        Cookie: cookieHeader,
      },
    });

    if (response.status === 404) {
      return null;
    }

    if (!response.ok) {
      return 'unavailable';
    }

    return response.json();
  } catch {
    return 'unavailable';
  }
}
