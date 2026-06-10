import { expect, test } from '@playwright/test';
import { getJobStatusLabel } from '../../app/shared/job-status';
import { createIsolatedTechnicianJobFixture } from '../helpers/test-fixtures';
import {
  authenticateApiRequest,
  addAuthSessionToBrowserContext,
  authenticateBrowserContext,
  createAuthSession,
  getTechnicianAuthCredentials,
} from '../helpers/auth';
import { hasApiPath } from '../helpers/api-path';

test('technician job detail explains next workflow steps and evidence state', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const completedLabel = getJobStatusLabel('COMPLETED');
  await authenticateBrowserContext(request, context, getTechnicianAuthCredentials());

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);

  const nextSteps = page.getByTestId('technician-next-steps');
  await expect(nextSteps).toBeVisible();
  await expect(nextSteps).toContainText('ขั้นตอนถัดไปของงานนี้');
  await expect(nextSteps).toContainText('ตรวจรายละเอียดงาน ลูกค้า สถานที่ และเครื่องแอร์ก่อนเริ่ม');
  await expect(nextSteps).toContainText('อัปเดตสถานะให้ตรงกับหน้างาน');
  await expect(nextSteps).toContainText('เพิ่มโน้ตช่างเมื่อพบอาการ งานที่ทำ หรือสิ่งที่ต้องติดตาม');
  await expect(nextSteps).toContainText('อัปโหลดรูปหลักฐานก่อน/หลัง หรือรูปปัญหาที่เกี่ยวข้อง');
  await expect(nextSteps).toContainText(`เลือก${completedLabel}เฉพาะหลังตรวจงานและหลักฐานเรียบร้อยแล้ว`);
  await expect(nextSteps).toContainText('หลักฐานตอนนี้: ยังไม่มีโน้ตช่าง / ยังไม่มีรูปหลักฐาน');
  await expect(nextSteps).toContainText('ยังไม่ใช่เงื่อนไขปิดงานที่ระบบบันทึกหรือบังคับ');

  await page.getByTestId('technician-status-select').selectOption('COMPLETED');
  const completionNote = page.getByTestId('technician-completion-evidence-note');
  await expect(completionNote).toBeVisible();
  await expect(completionNote).toContainText('ยังไม่มีโน้ตช่าง');
  await expect(completionNote).toContainText('ยังไม่มีรูปหลักฐาน');
  await expect(completionNote).toContainText(`ตรวจหรือเพิ่มโน้ตช่างและอัปโหลดรูปหลักฐานก่อนส่งสถานะ${completedLabel}`);
  await expect(completionNote).toContainText('ไม่ใช่ completion gate ที่ระบบบันทึกหรือบังคับ');
  await expect(page.getByTestId('technician-status-submit')).toBeEnabled();

  const updateResponsePromise = page.waitForResponse(
    (response) =>
      hasApiPath(response, `/jobs/technician/${sample.technicianId}/${sample.jobId}/status`) &&
      response.request().method() === 'PATCH',
  );
  await page.getByTestId('technician-status-submit').click();
  const updateResponse = await updateResponsePromise;
  expect(updateResponse.ok(), 'COMPLETED status update should succeed').toBeTruthy();
  await expect(nextSteps).toContainText(`งานนี้ถูกทำเครื่องหมาย${completedLabel}แล้ว`);
  await expect(nextSteps).toContainText('ตรวจทานโน้ตช่างและรูปหลักฐานหน้างานได้จากหน้านี้');
  await expect(nextSteps).toContainText('ไม่มีขั้นตอนถัดไปที่ต้องทำ เว้นแต่ทีมงานขอแก้ไขข้อมูล');
  await expect(nextSteps).toContainText(`สถานะ${completedLabel}ไม่ใช่หลักฐานการชำระเงิน`);
  await expect(nextSteps).toContainText('ไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก');
  await expect(nextSteps).not.toContainText('ชำระเงินแล้ว');
  await expect(nextSteps).not.toContainText('ลูกค้าตรวจรับแล้ว');
  await expect(page.getByRole('heading', { name: 'สรุปหลักฐานหลังปิดงาน' })).toBeVisible();
  await expect(page.getByText(`ใช้เพื่อตรวจทานหลักฐานหลังงานถูกทำเครื่องหมาย${completedLabel}เท่านั้น`)).toBeVisible();

  await page.getByTestId('technician-notes-textarea').fill(`TJF-1 note ${Date.now()}`);
  await page.getByTestId('technician-notes-submit').click();
  await expect(nextSteps).toContainText('หลักฐานตอนนี้: มีโน้ตช่างแล้ว / ยังไม่มีรูปหลักฐาน');
});

test('dispatcher read-only detail explains that technician owns mutations', async ({ context, page, request }) => {
  const sample = await createIsolatedTechnicianJobFixture(request);
  const completedLabel = getJobStatusLabel('COMPLETED');
  await authenticateApiRequest(request, getTechnicianAuthCredentials());
  const completedResponse = await request.patch(`${sample.apiURL}/jobs/technician/${sample.technicianId}/${sample.jobId}/status`, {
    data: { status: 'COMPLETED' },
  });
  expect(completedResponse.ok(), 'fixture job should be marked COMPLETED for read-only review').toBeTruthy();

  const dispatcherSession = await createAuthSession(request);
  await addAuthSessionToBrowserContext(context, dispatcherSession);

  await page.goto(`/technician/jobs/${sample.technicianId}/${sample.jobId}`);

  const nextSteps = page.getByTestId('technician-next-steps');
  await expect(nextSteps).toBeVisible();
  await expect(nextSteps).toContainText(`งานนี้ถูกทำเครื่องหมาย${completedLabel}แล้ว`);
  await expect(nextSteps).toContainText('มุมมองตรวจทานสำหรับทีมปฏิบัติการใช้ตรวจโน้ตและรูปหลักฐานเท่านั้น');
  await expect(nextSteps).toContainText(`สถานะ${completedLabel}ไม่ใช่หลักฐานการชำระเงิน`);
  await expect(nextSteps).toContainText('ไม่ใช่การตรวจรับจากลูกค้าหรือหน่วยงานภายนอก');
  await expect(page.getByTestId('technician-status-submit')).toHaveCount(0);
});
