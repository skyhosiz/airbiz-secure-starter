// RTE: Performs the create-job browser mutation against the existing jobs API contract.
// Boundary: API request/response parsing only; must not own React state, router refresh, or presentation.
import type { CreateJobPayload, CreateJobResult } from './create-job.types';
import { getJobsBrowserApiUrl } from './jobs-api-url';

export async function createJob(payload: CreateJobPayload): Promise<CreateJobResult> {
  const apiUrl = getJobsBrowserApiUrl();
  const response = await fetch(`${apiUrl}/jobs`, {
    method: 'POST',
    cache: 'no-store',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const result = await response.json();

  if (!response.ok) {
    const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
    throw new Error(message || 'สร้างงานไม่สำเร็จ');
  }

  return { id: result.id, serviceType: result.serviceType, status: result.status };
}
