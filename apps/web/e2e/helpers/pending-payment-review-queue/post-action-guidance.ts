// RTE: Assertions for staff queue guidance and post-review result copy.
// Boundary: UI copy proof only; does not call payment APIs directly.
import { expect, type Locator, type Page } from '@playwright/test';

export async function expectQueueGuidance(page: Page) {
  const guidance = page.getByTestId('pending-payment-review-guidance');
  await expect(guidance).toContainText('คิวนี้แสดงหลักฐานการชำระเงินที่รอพนักงานตรวจสอบเท่านั้น');
  await expect(guidance).toContainText('การยืนยันหรือปฏิเสธทำในหน้าใบแจ้งหนี้');
  await expect(guidance).toContainText('รายการที่ยืนยันหรือปฏิเสธแล้วจะออกจากคิว pending review');
}

export async function expectQueueReviewLinkGuidance(row: Locator) {
  await expect(row.getByTestId('pending-payment-review-link-note')).toContainText('Verify/Reject ทำในหน้าใบแจ้งหนี้');
}

export async function expectPostVerifyGuidance(page: Page) {
  await expect(page.getByTestId('invoice-payment-review-result')).toContainText('กลับไปคิวตรวจเพื่อดูรายการที่เหลือได้');
}
