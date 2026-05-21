// RTE: Browser API client for bounded/dependent create-job form options.
// Boundary: fetch/parse only; React state and job mutation stay in separate modules.
import type { JobCustomerRelations, JobCustomerSearchResult } from './create-job.types';
import { getJobsBrowserApiUrl } from './jobs-api-url';

async function readJsonOrThrow<T>(response: Response, fallbackMessage: string): Promise<T> {
  const body = await response.text();
  const result = body ? JSON.parse(body) : null;

  if (!response.ok) {
    const message = Array.isArray(result?.message) ? result.message.join(', ') : result?.message;
    throw new Error(message || fallbackMessage);
  }

  return result as T;
}

export async function searchJobFormCustomers(query: string): Promise<JobCustomerSearchResult> {
  const params = new URLSearchParams({ query });
  const response = await fetch(`${getJobsBrowserApiUrl()}/jobs/form-options/customers?${params}`, {
    cache: 'no-store',
    credentials: 'include',
  });

  return readJsonOrThrow<JobCustomerSearchResult>(response, 'ค้นหาลูกค้าไม่สำเร็จ');
}

export async function getJobFormCustomerRelations(customerId: string): Promise<JobCustomerRelations> {
  const params = new URLSearchParams({ customerId });
  const response = await fetch(`${getJobsBrowserApiUrl()}/jobs/form-options/customer-relations?${params}`, {
    cache: 'no-store',
    credentials: 'include',
  });

  return readJsonOrThrow<JobCustomerRelations>(response, 'โหลดข้อมูลลูกค้าไม่สำเร็จ');
}
