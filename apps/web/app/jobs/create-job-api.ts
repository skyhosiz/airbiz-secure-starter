// RTE: Performs the create-job browser mutation against the existing jobs API contract.
// Boundary: API request/response parsing only; must not own React state, router refresh, or presentation.
import type { CreateJobPayload, CreateJobResult } from './create-job.types';

export async function createJob(payload: CreateJobPayload): Promise<CreateJobResult> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/jobs`, {
    method: 'POST',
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
