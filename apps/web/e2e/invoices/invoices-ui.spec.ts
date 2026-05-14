// RTE: Verifies staff invoice UI auth and manual payment review from focused local/dev fixtures.
// Boundary: UI proof only; does not test bank integrations, OCR, public payment links, or tax invoice behavior.
import { test } from '@playwright/test';
import {
  accountantCanOpenInvoiceListAndDetail,
  cleanupInvoicesUiFixtures,
  invoicesRedirectUnauthenticatedUsersToLogin,
  invoicesShowAccessDeniedForTechnicianUsers,
  paymentSlipUploadRejectsInvalidMimeAndCrossBranchAccess,
  paymentSlipUploadRejectsUnauthenticatedAndTechnicianUsers,
  setupInvoicesUiFixtures,
  staffCanRejectPaymentWhileInvoiceRemainsIssued,
  staffCanUploadSlipImageAndVerifyPayment,
} from '../helpers/invoices-ui-fixtures';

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
  accountantCanOpenInvoiceListAndDetail({ page, context, request }));
test('staff can upload slip image and verify payment', async ({ context, page, request }) =>
  staffCanUploadSlipImageAndVerifyPayment({ page, context, request }));
test('staff can reject payment while invoice remains issued', async ({ context, page, request }) =>
  staffCanRejectPaymentWhileInvoiceRemainsIssued({ page, context, request }));
