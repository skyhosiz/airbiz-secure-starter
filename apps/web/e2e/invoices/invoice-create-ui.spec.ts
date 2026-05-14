// RTE: Verifies owner/admin invoice creation from job detail using focused local/dev fixtures.
// Boundary: UI proof only; does not test QR rendering, uploads, bank integrations, OCR, or tax invoice behavior.
import { test } from '@playwright/test';
import {
  cleanupInvoiceCreateUiFixtures,
  dispatcherCannotSeeInvoiceCreationAction,
  existingInvoiceHidesCreateForm,
  ownerCanCreateInvoiceFromJobDetail,
  ownerCanSeeCreateInvoiceForm,
  setupInvoiceCreateUiFixtures,
} from '../helpers/invoice-create-ui';

test.describe.configure({ mode: 'serial' });

test.beforeAll(setupInvoiceCreateUiFixtures);
test.afterAll(cleanupInvoiceCreateUiFixtures);

test('owner can open job detail and see create invoice form for a job without invoice', async ({ context, page, request }) => {
  await ownerCanSeeCreateInvoiceForm({ context, page, request });
});

test('owner creates invoice from job detail and lands on issued invoice detail', async ({ context, page, request }) => {
  await ownerCanCreateInvoiceFromJobDetail({ context, page, request });
});

test('job detail shows existing invoice link instead of create form after invoice exists', async ({ context, page, request }) => {
  await existingInvoiceHidesCreateForm({ context, page, request });
});

test('dispatcher can open job detail but cannot see invoice creation action', async ({ context, page, request }) => {
  await dispatcherCannotSeeInvoiceCreationAction({ context, page, request });
});
