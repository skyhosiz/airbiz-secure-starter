// RTE: Behavior cases for reminders API auth E2E.
// Boundary: invokes existing API endpoints only; no product behavior changes.
import { expect, type APIRequestContext } from '@playwright/test';
import { createAuthSession, getApiURL } from '../auth';
import { expectDryRunEnvelope, expectNoSensitiveReminderText, expectReminderRecipient } from './assertions';
import { getRemindersApiAuthFixturesOrFail } from './state';
import type { InvoiceReminderResponse, JobReminderResponse } from './types';

export async function rejectUnauthenticatedAndTechnicianReminderDryRuns(request: APIRequestContext) {
  const { technicianCredentials } = getRemindersApiAuthFixturesOrFail();
  const apiURL = getApiURL();
  for (const type of ['invoice', 'job'] as const) {
    const unauthenticatedResponse = await request.get(`${apiURL}/reminders/dry-run?type=${type}`);
    expect(unauthenticatedResponse.status()).toBe(401);
  }
  await createAuthSession(request, technicianCredentials);
  for (const type of ['invoice', 'job'] as const) {
    const technicianResponse = await request.get(`${apiURL}/reminders/dry-run?type=${type}`);
    expect(technicianResponse.status()).toBe(403);
  }
}

export async function ownerCanDryRunInvoiceRemindersWithBranchScope(request: APIRequestContext) {
  const { ownerCredentials, branchAIssuedInvoiceId, branchAIssuedInvoiceNumber, branchAOverdueInvoiceId, branchAPaidInvoiceId, branchBInvoiceNumber, fullLineUserId, fullPhone } = getRemindersApiAuthFixturesOrFail();
  const apiURL = getApiURL();
  await createAuthSession(request, ownerCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as InvoiceReminderResponse;
  const serializedBody = JSON.stringify(body);
  const candidateIds = body.candidates.map((candidate) => candidate.invoiceId);
  const issuedCandidate = body.candidates.find((candidate) => candidate.invoiceId === branchAIssuedInvoiceId);
  const missingLineCandidate = body.candidates.find((candidate) => candidate.invoiceId === branchAOverdueInvoiceId);
  expectDryRunEnvelope(body, 'invoice');
  for (const id of [branchAIssuedInvoiceId, branchAOverdueInvoiceId]) expect(candidateIds).toContain(id);
  expect(candidateIds).not.toContain(branchAPaidInvoiceId);
  expect(serializedBody).not.toContain(branchBInvoiceNumber);
  expectNoSensitiveReminderText(serializedBody, fullLineUserId, fullPhone);
  expectReminderRecipient(issuedCandidate, 'ready');
  expect(issuedCandidate?.invoiceNumber).toBe(branchAIssuedInvoiceNumber);
  for (const text of [`แจ้งเตือนใบแจ้งหนี้ ${branchAIssuedInvoiceNumber}`, 'ยอดชำระ 1,070.00 บาท', 'ชำระผ่าน PromptPay/โอนธนาคาร แล้วส่งสลิปให้ทีมงานตรวจสอบ', 'ระบบจะเปลี่ยนสถานะหลัง staff ยืนยันกับรายการเงินจริงเท่านั้น']) {
    expect(issuedCandidate?.messagePreview).toContain(text);
  }
  expectReminderRecipient(missingLineCandidate, 'missing_line_user_id');
  expect(missingLineCandidate?.messagePreview).toContain('กำหนดชำระ: ยังไม่ได้ระบุ');
}

export async function ownerCanDryRunJobRemindersWithBranchScope(request: APIRequestContext) {
  const fixtures = getRemindersApiAuthFixturesOrFail();
  const apiURL = getApiURL();
  await createAuthSession(request, fixtures.ownerCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as JobReminderResponse;
  const serializedBody = JSON.stringify(body);
  const candidateIds = body.candidates.map((candidate) => candidate.jobId);
  const upcomingCandidate = body.candidates.find((candidate) => candidate.jobId === fixtures.branchAUpcomingJobId);
  const missingLineCandidate = body.candidates.find((candidate) => candidate.jobId === fixtures.branchAMissingLineJobId);
  expectDryRunEnvelope(body, 'job');
  for (const id of [fixtures.branchAUpcomingJobId, fixtures.branchAMissingLineJobId]) expect(candidateIds).toContain(id);
  for (const excludedId of [fixtures.branchACompletedJobId, fixtures.branchACancelledJobId, fixtures.branchAEnRouteJobId, fixtures.branchAInProgressJobId, fixtures.branchAPastScheduledJobId]) {
    expect(candidateIds).not.toContain(excludedId);
  }
  expect(serializedBody).not.toContain(fixtures.branchBJobServiceType);
  expectNoSensitiveReminderText(serializedBody, fixtures.fullLineUserId, fixtures.fullPhone);
  expectReminderRecipient(upcomingCandidate, 'ready');
  expect(upcomingCandidate?.jobStatus).toBe('SCHEDULED');
  expect(upcomingCandidate?.serviceType).toBe(fixtures.branchAUpcomingJobServiceType);
  expect(upcomingCandidate?.serviceLocationLabel).toBe(fixtures.branchAUpcomingJobLocationLabel);
  for (const text of ['แจ้งเตือนนัดหมายบริการแอร์', `บริการ: ${fixtures.branchAUpcomingJobServiceType}`, 'วันเวลา:', `สถานที่: ${fixtures.branchAUpcomingJobLocationLabel}`, 'หากต้องการเปลี่ยนเวลานัด กรุณาติดต่อทีมงาน']) {
    expect(upcomingCandidate?.messagePreview).toContain(text);
  }
  expectReminderRecipient(missingLineCandidate, 'missing_line_user_id');
}

export async function adminCanDryRunInvoiceReminders(request: APIRequestContext) {
  const { adminCredentials, branchAIssuedInvoiceId, branchAUpcomingJobId } = getRemindersApiAuthFixturesOrFail();
  const apiURL = getApiURL();
  await createAuthSession(request, adminCredentials);
  const response = await request.get(`${apiURL}/reminders/dry-run?type=invoice`);
  expect(response.status()).toBe(200);
  const body = (await response.json()) as InvoiceReminderResponse;
  expect(body.sent).toBe(false);
  expect(body.candidates.some((candidate) => candidate.invoiceId === branchAIssuedInvoiceId)).toBeTruthy();
  const jobResponse = await request.get(`${apiURL}/reminders/dry-run?type=job`);
  expect(jobResponse.status()).toBe(200);
  const jobBody = (await jobResponse.json()) as JobReminderResponse;
  expect(jobBody.sent).toBe(false);
  expect(jobBody.candidates.some((candidate) => candidate.jobId === branchAUpcomingJobId)).toBeTruthy();
}
