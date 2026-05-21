// RTE: Branch-isolation cases for privileged technician read/photo paths.
// Boundary: verifies SEC-01 authorization behavior only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest } from '../auth';
import { getTechnicianBranchIsolationFixturesOrFail, technicianBranchIsolationState } from './state';
import type { BranchFixture, PhotoFixture, StaffRole } from './types';
import {
  getTechnicianJobDetail,
  getTechnicianJobs,
  getTechnicianPhotoFile,
  uploadTechnicianPhoto,
} from './requests';

type UploadedPhoto = { id: string };

async function ensurePhoto(
  request: APIRequestContext,
  branch: BranchFixture,
  credentials: { email: string; password: string },
  slot: 'branchAPhoto' | 'branchBPhoto',
): Promise<PhotoFixture> {
  const existing = technicianBranchIsolationState[slot];
  if (existing) return existing;

  await authenticateApiRequest(request, credentials);
  const response = await uploadTechnicianPhoto(request, branch.technicianId, branch.jobId);
  expect(response.status()).toBe(201);
  const photo = (await response.json()) as UploadedPhoto;
  expect(photo.id, 'uploaded technician photo should include id').toBeTruthy();
  technicianBranchIsolationState[slot] = { id: photo.id };
  return technicianBranchIsolationState[slot]!;
}

async function expectStaffCanReadBranch(
  request: APIRequestContext,
  role: StaffRole,
  branch: BranchFixture,
  photo: PhotoFixture,
) {
  const { staffCredentials } = getTechnicianBranchIsolationFixturesOrFail();
  await authenticateApiRequest(request, staffCredentials[role]);

  expect((await getTechnicianJobs(request, branch.technicianId)).status()).toBe(200);
  expect((await getTechnicianJobDetail(request, branch.technicianId, branch.jobId)).status()).toBe(200);
  expect((await getTechnicianPhotoFile(request, branch.technicianId, branch.jobId, photo.id)).status()).toBe(200);
}

async function expectStaffCannotReadBranch(
  request: APIRequestContext,
  role: StaffRole,
  branch: BranchFixture,
  photo: PhotoFixture,
) {
  const { staffCredentials } = getTechnicianBranchIsolationFixturesOrFail();
  await authenticateApiRequest(request, staffCredentials[role]);

  expect((await getTechnicianJobs(request, branch.technicianId)).status()).toBe(404);
  expect((await getTechnicianJobDetail(request, branch.technicianId, branch.jobId)).status()).toBe(404);
  expect((await getTechnicianPhotoFile(request, branch.technicianId, branch.jobId, photo.id)).status()).toBe(404);
}

export async function privilegedStaffCanReadSameBranchTechnicianPaths(request: APIRequestContext) {
  const fixtures = getTechnicianBranchIsolationFixturesOrFail();
  const photo = await ensurePhoto(request, fixtures.branchA, fixtures.branchATechnicianCredentials, 'branchAPhoto');

  for (const role of ['OWNER', 'ADMIN', 'DISPATCHER'] as const) {
    await expectStaffCanReadBranch(request, role, fixtures.branchA, photo);
  }
}

export async function privilegedStaffCannotReadCrossBranchTechnicianPaths(request: APIRequestContext) {
  const fixtures = getTechnicianBranchIsolationFixturesOrFail();
  const photo = await ensurePhoto(request, fixtures.branchB, fixtures.branchBTechnicianCredentials, 'branchBPhoto');

  for (const role of ['OWNER', 'ADMIN', 'DISPATCHER'] as const) {
    await expectStaffCannotReadBranch(request, role, fixtures.branchB, photo);
  }
}
