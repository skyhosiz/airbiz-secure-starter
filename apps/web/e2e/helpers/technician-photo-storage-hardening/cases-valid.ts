// RTE: Valid technician photo upload and protected file response hardening case.
// Boundary: E2E assertions only; uses local/dev fixture data.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getTechnicianAuthCredentials } from '../auth';
import { createIsolatedTechnicianJobFixture } from '../test-fixtures';
import { technicianPhotoFileUrl, uploadTechnicianJobPhoto, VALID_TECHNICIAN_PHOTOS } from './uploads';

type UploadedPhoto = {
  id: string;
};

export async function acceptValidTechnicianPhotoEvidence(request: APIRequestContext) {
  const fixture = await createIsolatedTechnicianJobFixture(request);
  await authenticateApiRequest(request, getTechnicianAuthCredentials());

  for (const photo of VALID_TECHNICIAN_PHOTOS) {
    const uploadResponse = await uploadTechnicianJobPhoto(request, fixture.technicianId, fixture.jobId, photo);
    expect(uploadResponse.status()).toBe(201);

    const uploadBody = (await uploadResponse.json()) as UploadedPhoto;
    expect(uploadBody.id).toBeTruthy();

    const fileResponse = await request.get(technicianPhotoFileUrl(fixture.technicianId, fixture.jobId, uploadBody.id));
    expect(fileResponse.status()).toBe(200);
    expect(fileResponse.headers()['content-type']).toContain(photo.expectedContentType);
    expect(fileResponse.headers()['cache-control']).toContain('no-store');
    expect(fileResponse.headers()['x-content-type-options']).toBe('nosniff');
  }
}
