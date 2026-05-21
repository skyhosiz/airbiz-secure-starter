// RTE: Technician own/cross-technician cases for SEC-01 branch isolation.
// Boundary: preserves existing technician ownership behavior.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { getTechnicianBranchIsolationFixturesOrFail } from './state';
import {
  getTechnicianJobDetail,
  getTechnicianJobs,
  getTechnicianPhotoFile,
  uploadTechnicianPhoto,
} from './requests';

export async function technicianOwnAccessStillWorks(request: APIRequestContext) {
  const { branchA, branchATechnicianCredentials } = getTechnicianBranchIsolationFixturesOrFail();
  await authenticateApiRequest(request, branchATechnicianCredentials);

  const uploadResponse = await uploadTechnicianPhoto(request, branchA.technicianId, branchA.jobId);
  expect(uploadResponse.status()).toBe(201);
  const photo = (await uploadResponse.json()) as { id: string };
  expect(photo.id, 'uploaded own technician photo should include id').toBeTruthy();

  expect((await getTechnicianJobs(request, branchA.technicianId)).status()).toBe(200);
  expect((await getTechnicianJobDetail(request, branchA.technicianId, branchA.jobId)).status()).toBe(200);
  expect((await getTechnicianPhotoFile(request, branchA.technicianId, branchA.jobId, photo.id)).status()).toBe(200);
}

export async function technicianCrossTechnicianAccessRemainsDenied(request: APIRequestContext) {
  const { branchA, branchB, branchATechnicianCredentials } = getTechnicianBranchIsolationFixturesOrFail();
  await authenticateApiRequest(request, branchATechnicianCredentials);

  expect((await getTechnicianJobs(request, branchB.technicianId)).status()).toBe(403);
  expect((await getTechnicianJobDetail(request, branchB.technicianId, branchB.jobId)).status()).toBe(403);
}
