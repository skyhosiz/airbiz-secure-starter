// RTE: Verifies public invoice payment link token security, customer-safe reads, and public slip upload API.
// Boundary: API proof only; does not render public pages, send LINE, run OCR, or auto-verify payments.
import { test } from '@playwright/test';
import {
  cleanupCustomerPaymentLinkApiFixtures,
  createCustomerPaymentLinkApiFixtures,
  rejectInvalidExpiredAndRevokedTokens,
  rejectPublicSlipBranchIdBody,
  rejectPublicSlipMissingInvalidAndOversizedFiles,
  rejectUnauthenticatedAndDisallowedPaymentLinkGeneration,
  requireBranchScopedPaymentLinks,
  requireBranchScopedStaffAccess,
  requireCustomerSafePublicInvoicePayload,
  requireMetadataWithoutPlaintextToken,
  requirePublicPaymentRoutesRateLimitedSafely,
  requirePublicSlipUploadPendingUntilStaffVerify,
} from '../helpers/customer-payment-link-api';

test.describe.configure({ mode: 'serial' });

test.beforeAll(createCustomerPaymentLinkApiFixtures);
test.afterAll(cleanupCustomerPaymentLinkApiFixtures);

test('staff payment link generation rejects unauthenticated and disallowed roles', async ({ request }) => {
  await rejectUnauthenticatedAndDisallowedPaymentLinkGeneration(request);
});

test('owner admin and accountant can generate branch-scoped payment links', async ({ request }) => {
  await requireBranchScopedPaymentLinks(request);
});

test('cross-branch staff cannot generate read or revoke another branch payment link', async ({ request }) => {
  await requireBranchScopedStaffAccess(request);
});

test('metadata route does not return plaintext token', async ({ request }) => {
  await requireMetadataWithoutPlaintextToken(request);
});

test('generated token reads a customer-safe public invoice payload only', async ({ request }) => {
  await requireCustomerSafePublicInvoicePayload(request);
});

test('valid token uploads slip as pending verification while staff verification remains required', async ({ request }) => {
  await requirePublicSlipUploadPendingUntilStaffVerify(request);
});

test('public slip upload validates file presence mime and size', async ({ request }) => {
  await rejectPublicSlipMissingInvalidAndOversizedFiles(request);
});

test('public slip upload rejects branchId in multipart body', async ({ request }) => {
  await rejectPublicSlipBranchIdBody(request);
});

test('invalid expired and revoked tokens are rejected without invoice disclosure', async ({ request }) => {
  await rejectInvalidExpiredAndRevokedTokens(request);
});

test('public payment read and upload routes return safe 429 responses when rate limited', async ({ request }) => {
  await requirePublicPaymentRoutesRateLimitedSafely(request);
});
