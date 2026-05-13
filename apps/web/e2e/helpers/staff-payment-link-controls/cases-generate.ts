// RTE: Staff payment-link generation E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { publicPathFromPaymentLink } from '../payment-fixtures';
import { expectNoUnsafeStaffText } from './assertions';
import { getFixturesOrSkip } from './fixtures';

export async function requireAuthorizedStaffCanGeneratePaymentLink({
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

  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('ยังไม่มีลิงก์');
  await expect(page.getByTestId('staff-payment-link-copy')).toBeHidden();

  page.once('dialog', (dialog) => void dialog.accept());
  await page.getByTestId('staff-payment-link-generate').click();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('เปิดใช้งาน');
  await expect(page.getByTestId('staff-payment-link-url')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-copy')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว',
  );

  const publicPath = publicPathFromPaymentLink(await page.getByTestId('staff-payment-link-url').inputValue());
  expect(publicPath.startsWith('/pay/')).toBeTruthy();

  const publicContext = await page.context().browser()!.newContext();
  const publicPage = await publicContext.newPage();
  try {
    await publicPage.goto(publicPath);
    await expect(publicPage).not.toHaveURL(/\/login/);
    await expect(publicPage.getByTestId('public-payment-page')).toBeVisible();
    await expect(publicPage.getByRole('heading', { name: invoice.invoiceNumber })).toBeVisible();
  } finally {
    await publicContext.close();
  }

  await expectNoUnsafeStaffText((await page.locator('body').innerText()) ?? '', invoice.branchId);
}
