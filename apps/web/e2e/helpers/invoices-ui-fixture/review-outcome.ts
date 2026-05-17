// RTE: Assertions for invoice payment review outcome copy.
// Boundary: E2E UI assertions only; does not mutate payment state.
import { expect, type Page } from '@playwright/test';

export async function expectVerifiedPaymentReviewOutcome(page: Page) {
  await expect(page.getByText('VERIFIED', { exact: true })).toBeVisible();
  await expect(page.getByText('PAID', { exact: true })).toBeVisible();
  await expect(page.getByTestId('invoice-payment-verified-outcome')).toContainText('The invoice became PAID through staff verification.');
  await expect(page.getByText('Review completed by staff')).toBeVisible();
}

export async function expectRejectedPaymentReviewOutcome(page: Page, reason: string) {
  await expect(page.getByText('REJECTED', { exact: true })).toBeVisible();
  await expect(page.getByTestId('invoice-payment-rejection-reason')).toHaveText(`Rejection reason: ${reason}`);
  await expect(page.getByTestId('invoice-payment-rejected-outcome')).toContainText('invoice remains unpaid/issued');
  await expect(page.getByText('Review rejected by staff')).toBeVisible();
  await expect(page.getByText('ISSUED', { exact: true })).toBeVisible();
}
