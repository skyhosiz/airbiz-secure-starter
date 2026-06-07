// RTE: Verifies staff invoice UI auth and manual payment review from focused local/dev fixtures.
// Boundary: UI proof only; does not test bank integrations, OCR, public payment links, or tax invoice behavior.
import { expect, test } from '@playwright/test';
import {
  accountantCanOpenInvoiceListAndDetail,
  cleanupInvoicesUiFixtures,
  getInvoicesUiFixturesOrSkip,
  invoicesRedirectUnauthenticatedUsersToLogin,
  invoicesShowAccessDeniedForTechnicianUsers,
  paymentSlipUploadRejectsInvalidMimeAndCrossBranchAccess,
  paymentSlipUploadRejectsUnauthenticatedAndTechnicianUsers,
  signInAsInvoiceUiAccountant,
  setupInvoicesUiFixtures,
  staffCanRejectPaymentWhileInvoiceRemainsIssued,
  staffCanUploadSlipImageAndVerifyPayment,
  uploadInvoiceUiSlip,
} from '../helpers/invoices-ui-fixtures';
import { getApiURL } from '../helpers/auth';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await setupInvoicesUiFixtures();
});

test.afterAll(async () => {
  await cleanupInvoicesUiFixtures();
});

test('invoices redirects unauthenticated users to login', async ({ page }) =>
  invoicesRedirectUnauthenticatedUsersToLogin({ page }));
test('invoices shows access denied for technician users', async ({ context, page, request }) =>
  invoicesShowAccessDeniedForTechnicianUsers({ page, context, request }));
test('payment slip upload rejects unauthenticated and technician users', async ({ context, page, request }) =>
  paymentSlipUploadRejectsUnauthenticatedAndTechnicianUsers({ page, context, request }));
test('payment slip upload rejects invalid MIME and cross-branch access', async ({ request }) =>
  paymentSlipUploadRejectsInvalidMimeAndCrossBranchAccess({ request }));
test('accountant can open invoice list and detail', async ({ context, page, request }) =>
  {
    await accountantCanOpenInvoiceListAndDetail({ page, context, request });
    const nextAction = page.getByTestId('invoice-operational-next-action');
    await expect(nextAction).toContainText('ใบแจ้งหนี้นี้ออกแล้ว แต่ยังไม่เป็น PAID');
    await expect(nextAction).toContainText('สถานะใบแจ้งหนี้และการชำระเงินแยกจากสถานะงาน COMPLETED');
  });
test('staff can upload slip image and verify payment', async ({ context, page, request }) => {
  await staffCanUploadSlipImageAndVerifyPayment({ page, context, request });
  const nextAction = page.getByTestId('invoice-operational-next-action');
  await expect(nextAction).toContainText('PAID มาจากการกดยืนยันโดยเจ้าหน้าที่เท่านั้น');
});
test('staff can reject payment while invoice remains issued', async ({ context, page, request }) => {
  await staffCanRejectPaymentWhileInvoiceRemainsIssued({ page, context, request });
  const nextAction = page.getByTestId('invoice-operational-next-action');
  await expect(nextAction).toContainText('มีหลักฐานที่ถูก Reject แล้ว');
  await expect(nextAction).toContainText('ใบแจ้งหนี้ยังไม่ถือว่าชำระแล้วจนกว่าจะมีหลักฐานที่เจ้าหน้าที่ยืนยันแล้ว');
});
test('invoice detail explains pending payment evidence handoff', async ({ context, page, request }) => {
  const { rejectInvoice } = getInvoicesUiFixturesOrSkip();
  await signInAsInvoiceUiAccountant(request, context);
  const response = await uploadInvoiceUiSlip(request, getApiURL(), rejectInvoice.invoiceId);
  expect(response.ok(), 'payment evidence upload should create pending evidence').toBeTruthy();

  await page.goto(`/invoices/${rejectInvoice.invoiceId}`);

  const nextAction = page.getByTestId('invoice-operational-next-action');
  await expect(nextAction).toContainText('มีหลักฐานการชำระเงินที่รอการตรวจสอบ');
  await expect(nextAction).toContainText('ใช้ปุ่มยืนยันหรือปฏิเสธเดิมในหน้านี้');
  await expect(nextAction).toContainText('หลักฐานที่รอตรวจยังไม่ใช่การยืนยันว่าเงินเข้าแล้ว');
  await expect(nextAction).not.toContainText('auto-paid');
  await expect(nextAction).not.toContainText('bank verified');
  await expect(nextAction).not.toContainText('gateway verified');
  await expect(nextAction).not.toContainText('OCR verified');
});
