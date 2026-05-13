// RTE: Invalid public slip upload validation case.
// Boundary: public upload validation assertion helper only.
import { expect, type Page } from '@playwright/test';
import { OVERSIZED_SLIP_BYTES } from './constants';
import { getFixturesOrSkip } from './fixtures';
import { findLatestPayment } from './queries';

export async function requireInvalidSlipFilesRejectedBeforeUpload(page: Page) {
  const { validationInvoice } = getFixturesOrSkip();

  await page.goto(`/pay/${validationInvoice.token}`);
  await page.getByTestId('public-slip-file-input').setInputFiles({
    name: 'not-a-slip.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });
  await page.getByTestId('public-slip-submit').click();
  await expect(page.getByTestId('public-slip-error')).toContainText('รองรับเฉพาะไฟล์รูปภาพ');

  await page.getByTestId('public-slip-file-input').setInputFiles({
    name: 'oversized-slip.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(OVERSIZED_SLIP_BYTES),
  });
  await page.getByTestId('public-slip-submit').click();
  await expect(page.getByTestId('public-slip-error')).toContainText('ไม่เกิน 5 MB');

  const payment = await findLatestPayment(validationInvoice.id);
  expect(payment).toBeNull();
}
