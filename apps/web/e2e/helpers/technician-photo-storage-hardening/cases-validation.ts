// RTE: Rejected technician photo upload hardening cases.
// Boundary: E2E assertions only; no product behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL, getTechnicianAuthCredentials } from '../auth';
import { ONE_PIXEL_PNG } from '../payment-fixtures';
import { createIsolatedTechnicianJobFixture } from '../test-fixtures';
import { OVERSIZED_PHOTO_BYTES, uploadTechnicianJobPhoto } from './uploads';

type JobDetail = {
  photos?: Array<{ id: string }>;
};

async function getPhotoCount(request: APIRequestContext, technicianId: string, jobId: string) {
  const response = await request.get(`${getApiURL()}/jobs/technician/${technicianId}/${jobId}`);
  expect(response.status()).toBe(200);
  const detail = (await response.json()) as JobDetail;
  return detail.photos?.length ?? 0;
}

export async function rejectUnsafeTechnicianPhotoEvidence(request: APIRequestContext) {
  const fixture = await createIsolatedTechnicianJobFixture(request);
  await authenticateApiRequest(request, getTechnicianAuthCredentials());

  const initialPhotoCount = await getPhotoCount(request, fixture.technicianId, fixture.jobId);
  const spoofedResponse = await uploadTechnicianJobPhoto(request, fixture.technicianId, fixture.jobId, {
    name: 'spoofed-job-photo.png',
    mimeType: 'image/png',
    buffer: Buffer.from('not a png image'),
  });
  expect(spoofedResponse.status()).toBe(400);

  const mismatchedResponse = await uploadTechnicianJobPhoto(request, fixture.technicianId, fixture.jobId, {
    name: 'mismatched-job-photo.jpg',
    mimeType: 'image/jpeg',
    buffer: ONE_PIXEL_PNG,
  });
  expect(mismatchedResponse.status()).toBe(400);

  const oversizedResponse = await uploadTechnicianJobPhoto(request, fixture.technicianId, fixture.jobId, {
    name: 'oversized-job-photo.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(OVERSIZED_PHOTO_BYTES),
  });
  expect([400, 413]).toContain(oversizedResponse.status());

  const finalPhotoCount = await getPhotoCount(request, fixture.technicianId, fixture.jobId);
  expect(finalPhotoCount).toBe(initialPhotoCount);
}
