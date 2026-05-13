// RTE: Verifies the customer-facing public invoice payment page and slip upload flow.
// Boundary: Public page proof only; does not add staff UI, public slip viewing, OCR, LINE, bank APIs, or auto-paid behavior.
import { test } from '@playwright/test';
import {
  cleanupCustomerPaymentPageFixtures,
  createCustomerPaymentPageFixtures,
  requireCustomerSlipUploadPendingUntilStaffVerify,
  requireInvalidExpiredAndRevokedTokensSafeState,
  requireInvalidSlipFilesRejectedBeforeUpload,
  requirePublicPaymentPageSafeInvoiceData,
} from '../helpers/customer-payment-page';

test.describe.configure({ mode: 'serial' });

test.beforeAll(createCustomerPaymentPageFixtures);
test.afterAll(cleanupCustomerPaymentPageFixtures);

test('public payment page loads by valid token without staff login and renders safe invoice data', async ({ page }) => {
  await requirePublicPaymentPageSafeInvoiceData(page);
});

test('invalid expired and revoked tokens show safe invalid-link state', async ({ page }) => {
  await requireInvalidExpiredAndRevokedTokensSafeState(page);
});

test('customer can upload a valid slip from the public page and staff verification remains required', async ({ page, request }) => {
  await requireCustomerSlipUploadPendingUntilStaffVerify(page, request);
});

test('public page rejects unsupported and oversized slip files before upload', async ({ page }) => {
  await requireInvalidSlipFilesRejectedBeforeUpload(page);
});
