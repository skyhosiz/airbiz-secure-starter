// RTE: Loads branch-scoped staff job detail data for the job detail page.
// Boundary: server fetch helpers only; must not render JSX or mutate jobs/invoices.
import { cookies } from 'next/headers';
import { getInvoices, type StaffInvoice } from '../../invoices/invoices.api';
import type { JobDetail } from './job-detail.types';

async function getCookieHeader() {
  const cookieStore = await cookies();
  return cookieStore
    .getAll()
    .map((cookie) => `${cookie.name}=${cookie.value}`)
    .join('; ');
}

export async function getJobDetail(id: string): Promise<JobDetail | null | 'unavailable'> {
  const apiUrl = process.env.API_URL ?? 'http://localhost:4000';
  try {
    const response = await fetch(`${apiUrl}/jobs/${id}`, {
      cache: 'no-store',
      headers: {
        Cookie: await getCookieHeader(),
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

export async function getInvoiceForJob(jobId: string): Promise<StaffInvoice | null | 'unavailable'> {
  const invoices = await getInvoices();

  if (!invoices) {
    return 'unavailable';
  }

  return invoices.find((invoice) => invoice.jobId === jobId) ?? null;
}
