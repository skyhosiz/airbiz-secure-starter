// RTE: Staff payment-link revoke E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { publicPathFromPaymentLink } from '../payment-fixtures';
import { getFixturesOrSkip } from './fixtures';

export async function requireStaffCanRevokePaymentLink({
  page,
  context,
  request,
}: {
  page: Page;
  context: BrowserContext;
  request: APIRequestContext;
}) {
  const { ownerCredentials, invoice } = getFixturesOrSkip();

  await authenticateBrowserContext(request, context, ownerCredentials);
  await page.goto(`/invoices/${invoice.invoiceId}`);

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  const publicPath = publicPathFromPaymentLink(await page.getByTestId('staff-payment-link-url').inputValue());

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-revoke').click();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('ยกเลิกแล้ว');
  await expect(page.getByTestId('staff-payment-link-url')).toBeHidden();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('CANCELLED');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText('ลิงก์/คำขอชำระเงินถูกยกเลิก ไม่ใช่การปฏิเสธสลิป');

  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-invalid')).toBeVisible();
  } finally {
    await publicContext.close();
  }
}
