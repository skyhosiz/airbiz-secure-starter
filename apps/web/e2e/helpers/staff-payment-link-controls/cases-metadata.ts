// RTE: Staff payment-link metadata reload E2E case.
// Boundary: test case helper only; no product behavior.
import { expect, type APIRequestContext, type BrowserContext, type Page } from '@playwright/test';
import { authenticateBrowserContext } from '../auth';
import { publicPathFromPaymentLink } from '../payment-fixtures';
import { expectNoUnsafeStaffText } from './assertions';
import { getFixturesOrSkip } from './fixtures';

export async function requireMetadataReloadHidesPlaintextPaymentUrl({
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
  const freshPath = publicPathFromPaymentLink(await page.getByTestId('staff-payment-link-url').inputValue());

  await page.reload();
  await expect(page.getByTestId('staff-payment-link-controls')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-status')).toContainText('เปิดใช้งาน');
  await expect(page.getByTestId('staff-payment-link-metadata-only')).toBeVisible();
  await expect(page.getByTestId('staff-payment-link-url')).toBeHidden();
  await expect(page.getByTestId('staff-payment-link-copy')).toBeHidden();
  await expect(page.getByTestId('staff-payment-intent-reference')).toBeVisible();
  await expect(page.getByTestId('staff-payment-intent-status')).toContainText('ACTIVE');

  const pageText = (await page.locator('body').innerText()) ?? '';
  expect(pageText.includes(freshPath)).toBeFalsy();
  await expectNoUnsafeStaffText(pageText, invoice.branchId);
}
