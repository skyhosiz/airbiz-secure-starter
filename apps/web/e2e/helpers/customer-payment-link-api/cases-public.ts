import { expect, request as playwrightRequest, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { uploadPublicPaymentSlip } from '../payment-fixtures';
import { expectNoUnsafePublicFields } from './assertions';
import { assertPublicAndStaffPendingState } from './cases-public-state';
import { getFixturesOrSkip, getRoleCredentials } from './fixtures';
import { findLatestPayment } from './queries';
import type { PublicInvoiceResponse, PublicPaymentLinkMetadata, PublicPaymentLinkResponse, PublicUploadPaymentSlipResponse, StaffInvoiceResponse } from './types';

export async function requireMetadataWithoutPlaintextToken(request: APIRequestContext) {
  const { branchA, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getRoleCredentials(credentials, 'ACCOUNTANT'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  expect(generated.token).toBeTruthy();

  const metadataResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(metadataResponse.status()).toBe(200);
  const metadata = (await metadataResponse.json()) as PublicPaymentLinkMetadata;
  expect(metadata.enabled).toBeTruthy();
  expect(metadata.status).toBe('ACTIVE');
  expect(metadata.token).toBeUndefined();
  expect(JSON.stringify(metadata).includes(generated.token)).toBeFalsy();
}

export async function requireCustomerSafePublicInvoicePayload(request: APIRequestContext) {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getRoleCredentials(credentials, 'OWNER'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  const publicResponse = await request.get(`${apiURL}/public/invoices/${generated.token}?branchId=${branchB.branchId}`);
  expect(publicResponse.status()).toBe(200);
  const publicInvoice = (await publicResponse.json()) as PublicInvoiceResponse;

  expect(publicInvoice.invoiceNumber).toBe(branchA.invoiceNumber);
  expect(publicInvoice.total).toBe('1070');
  expect(publicInvoice.paymentStatus).toBe('AWAITING_PAYMENT');
  expect(publicInvoice.paymentInstructions.invoiceNumber).toBe(branchA.invoiceNumber);
  expect(publicInvoice.customer.fullName).toContain('E2E Customer Pay');
  expect(publicInvoice.service.type).toContain('Aircon cleaning');
  expect(publicInvoice.service.locationLabel).toContain('Customer safe location');
  expect(publicInvoice.business.name).toContain('Airbiz Branch A');
  expectNoUnsafePublicFields(publicInvoice);

  const detailResponse = await request.get(`${apiURL}/invoices/${branchA.invoiceId}`);
  const staffInvoice = (await detailResponse.json()) as Pick<StaffInvoiceResponse, 'status'>;
  expect(staffInvoice.status).toBe('ISSUED');
}

export async function requirePublicSlipUploadPendingUntilStaffVerify(request: APIRequestContext) {
  const { branchA, branchB, credentials } = getFixturesOrSkip();
  const apiURL = getApiURL();
  await authenticateApiRequest(request, getRoleCredentials(credentials, 'OWNER'));
  const generateResponse = await request.post(`${apiURL}/invoices/${branchA.invoiceId}/public-payment-link`);
  expect(generateResponse.status()).toBe(201);
  const generated = (await generateResponse.json()) as PublicPaymentLinkResponse;
  const publicContext = await playwrightRequest.newContext();

  try {
    const uploadResponse = await uploadPublicPaymentSlip(publicContext, apiURL, generated.token, {
      queryBranchId: branchB.branchId,
      reference: `public-slip-${Date.now()}`,
    });
    expect(uploadResponse.status()).toBe(201);
    const uploadBody = (await uploadResponse.json()) as PublicUploadPaymentSlipResponse;
    expect(uploadBody.paymentStatus).toBe('PENDING_VERIFICATION');
    expect(uploadBody.method).toBe('PROMPTPAY');
    expect(uploadBody.amount).toBe('1070');
    expectNoUnsafePublicFields(uploadBody);
    const payment = await findLatestPayment(branchA.invoiceId);
    expect(payment, 'public upload should create a branch-scoped payment').toBeTruthy();
    expect(payment!.invoiceId).toBe(branchA.invoiceId);
    expect(payment!.status).toBe('PENDING_VERIFICATION');
    expect(payment!.slipObjectKey).toBeTruthy();
    await assertPublicAndStaffPendingState(request, publicContext, apiURL, generated.token, branchA.invoiceId, payment!.id);
  } finally {
    await publicContext.dispose();
  }
}
