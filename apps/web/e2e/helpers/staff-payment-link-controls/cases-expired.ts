// RTE: Expired PaymentIntent staff wording E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { getFixturesOrSkip } from './fixtures';
import { expireActivePaymentIntentWindow } from './payment-intents';

export async function requireExpiredPaymentIntentStaffWording({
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
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');

  await expireActivePaymentIntentWindow(invoice.invoiceId);
  await page.reload();

  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('EXPIRED');
  await expect(page.getByTestId('staff-payment-intent-note')).toContainText(
    'ช่วงเวลาที่คาดว่าจะชำระหมดอายุ ไม่ได้แปลว่าชำระล้มเหลว',
  );
}
