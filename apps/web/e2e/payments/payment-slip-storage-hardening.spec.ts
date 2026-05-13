// RTE: Verifies payment slip evidence storage hardening for staff and public upload flows.
// Boundary: API/storage proof only; does not add public slip viewing, auto-paid behavior, QR, OCR, LINE, bank APIs, or object storage migration.
import { test } from '@playwright/test';
import {
  cleanupPaymentSlipStorageHardeningFixtures,
  createPaymentSlipStorageHardeningFixtures,
  rejectSpoofedAndOversizedSlipEvidence,
  requirePublicUploadRemainsPendingVerification,
  requireStaffUploadProtectedNosniffSlipView,
} from '../helpers/payment-slip-storage-hardening';

test.describe.configure({ mode: 'serial' });

test.beforeAll(async () => {
  await createPaymentSlipStorageHardeningFixtures();
});

test.afterAll(async () => {
  await cleanupPaymentSlipStorageHardeningFixtures();
});

test('staff upload accepts valid PNG JPEG and WebP evidence with protected nosniff slip view', async ({ request }) => {
  await requireStaffUploadProtectedNosniffSlipView(request);
});

test('public upload accepts valid image evidence but remains pending verification only', async ({ request }) => {
  await requirePublicUploadRemainsPendingVerification(request);
});

test('spoofed MIME and oversized slip evidence are rejected without unsafe state changes', async ({ request }) => {
  await rejectSpoofedAndOversizedSlipEvidence(request);
});
