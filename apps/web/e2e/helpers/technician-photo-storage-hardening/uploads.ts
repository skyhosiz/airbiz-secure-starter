// RTE: Upload request helpers and image fixtures for technician photo storage hardening.
// Boundary: E2E request helpers only; no product behavior.
import type { APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';
import { MINIMAL_JPEG, MINIMAL_WEBP, ONE_PIXEL_PNG } from '../payment-fixtures';

export const OVERSIZED_PHOTO_BYTES = 5 * 1024 * 1024 + 1;

export type TechnicianPhotoFile = {
  name: string;
  mimeType: string;
  buffer: Buffer;
  expectedContentType?: string;
};

export const VALID_TECHNICIAN_PHOTOS: TechnicianPhotoFile[] = [
  { name: 'valid-job-photo.png', mimeType: 'image/png', buffer: ONE_PIXEL_PNG, expectedContentType: 'image/png' },
  { name: 'valid-job-photo.jpg', mimeType: 'image/jpeg', buffer: MINIMAL_JPEG, expectedContentType: 'image/jpeg' },
  { name: 'valid-job-photo.webp', mimeType: 'image/webp', buffer: MINIMAL_WEBP, expectedContentType: 'image/webp' },
];

export function technicianPhotoFileUrl(technicianId: string, jobId: string, photoId: string) {
  return `${getApiURL()}/jobs/technician/${technicianId}/${jobId}/photos/${photoId}/file`;
}

export function uploadTechnicianJobPhoto(
  request: APIRequestContext,
  technicianId: string,
  jobId: string,
  photo: TechnicianPhotoFile,
) {
  return request.post(`${getApiURL()}/jobs/technician/${technicianId}/${jobId}/photos`, {
    multipart: {
      photoType: 'ISSUE',
      photo,
    },
  });
}
