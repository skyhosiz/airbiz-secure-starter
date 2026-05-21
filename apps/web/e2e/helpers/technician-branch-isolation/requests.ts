// RTE: API request helpers for SEC-01 technician branch-isolation E2E.
// Boundary: calls existing public test interface only.
import type { APIRequestContext } from '@playwright/test';
import { getApiURL } from '../auth';

const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

export function technicianJobsPath(technicianId: string) {
  return `/jobs/technician/${technicianId}`;
}

export function technicianJobDetailPath(technicianId: string, jobId: string) {
  return `${technicianJobsPath(technicianId)}/${jobId}`;
}

export function technicianPhotoFilePath(technicianId: string, jobId: string, photoId: string) {
  return `${technicianJobDetailPath(technicianId, jobId)}/photos/${photoId}/file`;
}

export function getTechnicianJobs(request: APIRequestContext, technicianId: string) {
  return request.get(`${getApiURL()}${technicianJobsPath(technicianId)}`);
}

export function getTechnicianJobDetail(request: APIRequestContext, technicianId: string, jobId: string) {
  return request.get(`${getApiURL()}${technicianJobDetailPath(technicianId, jobId)}`);
}

export function getTechnicianPhotoFile(request: APIRequestContext, technicianId: string, jobId: string, photoId: string) {
  return request.get(`${getApiURL()}${technicianPhotoFilePath(technicianId, jobId, photoId)}`);
}

export async function uploadTechnicianPhoto(request: APIRequestContext, technicianId: string, jobId: string) {
  const response = await request.post(`${getApiURL()}${technicianJobDetailPath(technicianId, jobId)}/photos`, {
    multipart: {
      photoType: 'ISSUE',
      photo: {
        name: `sec01-${Date.now()}.png`,
        mimeType: 'image/png',
        buffer: PNG_BYTES,
      },
    },
  });

  return response;
}
