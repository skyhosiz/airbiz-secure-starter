// RTE: Assertions for invoice payment review outcome copy.
// Boundary: E2E UI assertions only; does not mutate payment state.
import { expect, type Page } from '@playwright/test';

export async function expectVerifiedPaymentReviewOutcome(page: Page) {
  await expect(page.getByText('ยืนยันโดยเจ้าหน้าที่แล้ว', { exact: true })).toBeVisible();
  await expect(page.getByText('PAID', { exact: true })).toBeVisible();
  await expect(page.getByTestId('invoice-payment-verified-outcome')).toContainText('ใบแจ้งหนี้จึงเป็น PAID ผ่านการตรวจสอบของเจ้าหน้าที่เท่านั้น');
  await expect(page.getByText('ตรวจเสร็จแล้วโดยเจ้าหน้าที่')).toBeVisible();
}

export async function expectRejectedPaymentReviewOutcome(page: Page, reason: string) {
  await expect(page.getByText('ปฏิเสธหลักฐานแล้ว', { exact: true })).toBeVisible();
  await expect(page.getByTestId('invoice-payment-rejection-reason')).toHaveText(`เหตุผลที่ปฏิเสธ: ${reason}`);
  await expect(page.getByTestId('invoice-payment-rejected-outcome')).toContainText('ใบแจ้งหนี้ยังไม่ถือว่าชำระแล้ว');
  await expect(page.getByText('ปฏิเสธแล้วโดยเจ้าหน้าที่')).toBeVisible();
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
}
