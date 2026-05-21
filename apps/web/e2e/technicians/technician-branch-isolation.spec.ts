// RTE: SEC-01 regression for technician branch isolation on read/detail/photo paths.
// Boundary: API authorization only; no product state transitions or UI behavior.
import { test } from '@playwright/test';
import {
  cleanupTechnicianBranchIsolationFixtures,
  privilegedStaffCanReadSameBranchTechnicianPaths,
  privilegedStaffCannotReadCrossBranchTechnicianPaths,
  setupTechnicianBranchIsolationFixtures,
  technicianCrossTechnicianAccessRemainsDenied,
  technicianOwnAccessStillWorks,
} from '../helpers/technician-branch-isolation';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupTechnicianBranchIsolationFixtures);
test.afterAll(cleanupTechnicianBranchIsolationFixtures);

test('Branch A owner admin and dispatcher cannot read Branch B technician paths', async ({ request }) => {
  await privilegedStaffCannotReadCrossBranchTechnicianPaths(request);
});

test('same-branch owner admin and dispatcher can read technician paths', async ({ request }) => {
  await privilegedStaffCanReadSameBranchTechnicianPaths(request);
});

test('technician own access works and cross-technician access remains denied', async ({ request }) => {
  await technicianOwnAccessStillWorks(request);
  await technicianCrossTechnicianAccessRemainsDenied(request);
});
