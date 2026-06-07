// RTE: Verifies technician web route authorization states for dispatcher read-only and technician ownership access.
// Boundary: UI authorization only; API status matrix is covered by technician-api-auth.spec.ts.
import { expect, test } from '@playwright/test';
import {
  addAuthSessionToBrowserContext,
  authenticateBrowserContext,
  createAuthSession,
  getTechnicianAuthCredentials,
} from '../helpers/auth';
import {
  createIsolatedTechnicianJobFixture,
  createSecondaryTechnicianFixture,
  deleteSecondaryTechnicianFixture,
  type SecondaryTechnicianFixture,
} from '../helpers/test-fixtures';

let secondaryTechnicianFixture: SecondaryTechnicianFixture | null = null;

test.afterAll(async () => {
  await deleteSecondaryTechnicianFixture(secondaryTechnicianFixture);
});

test('technician cannot open another technician workload route', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  secondaryTechnicianFixture = await createSecondaryTechnicianFixture(sample.branchId);
  expect(secondaryTechnicianFixture.branchId).toBe(sample.branchId);
  expect(secondaryTechnicianFixture.userId).not.toBe(sample.technicianId);

  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());

  await page.goto(`/technician/jobs/${secondaryTechnicianFixture.userId}`);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์ดูรายการงานของช่างคนนี้' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ดูได้เฉพาะรายการงานของช่างที่ได้รับอนุญาตเท่านั้น')).toBeVisible();

  await page.goto(`/technician/jobs/${secondaryTechnicianFixture.userId}/${sample.jobId}`);
  await expect(page.getByRole('heading', { name: 'ไม่มีสิทธิ์เข้าถึงรายละเอียดงานช่าง' })).toBeVisible();
  await expect(page.getByText('บัญชีนี้ยังไม่มีสิทธิ์ดูงานช่างรายการนี้ โปรดตรวจสอบบทบาทหรือการมอบหมายงาน')).toBeVisible();
});

test('technician own job detail shows mutation forms', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const technicianIdentity = await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());
  expect(sample.technicianId).toBe(technicianIdentity.id);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await expect(page.getByTestId('technician-status-submit')).toBeVisible();
  await expect(page.getByTestId('technician-notes-submit')).toBeVisible();
  await expect(page.getByTestId('technician-photo-submit')).toBeVisible();
});

test('dispatcher can open technician job detail without mutation forms', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const dispatcherSession = await createAuthSession(request);
  await addAuthSessionToBrowserContext(context, dispatcherSession);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);
  await expect(page.getByText('ไม่มีสิทธิ์เข้าถึงรายละเอียดงานช่าง')).toHaveCount(0);
  await expect(page.getByTestId('technician-status-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-notes-submit')).toHaveCount(0);
  await expect(page.getByTestId('technician-photo-submit')).toHaveCount(0);
});
