// RTE: Invoices API branch-scoped invoice cases.
// Boundary: create/list/detail and cross-branch denial only.
import { expect, type APIRequestContext } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { getFixturesOrSkip, setupState } from './state';
import type { InvoiceResponse } from './types';

export async function createListAndReadBranchScopedInvoice(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { branchA, branchB, accountantCredentials } = getFixturesOrSkip();
  const identity = await authenticateApiRequest(request, accountantCredentials);
  expect(identity.branchId).toBe(branchA.branchId);

  const createResponse = await request.post(`${apiURL}/invoices`, {
    data: {
      jobId: branchA.invoiceJobId,
      subtotal: 1000,
      taxAmount: 70,
      dueAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    },
  });
  expect(createResponse.status()).toBe(201);

  const invoice = (await createResponse.json()) as InvoiceResponse;
  expect(invoice.id).toBeTruthy();
  expect(invoice.jobId).toBe(branchA.invoiceJobId);
  expect(invoice.status).toBe('ISSUED');
  setupState.createdInvoiceIds.push(invoice.id);
  setupState.primaryInvoiceId = invoice.id;

  const listResponse = await request.get(`${apiURL}/invoices`);
  expect(listResponse.status()).toBe(200);
  const invoices = (await listResponse.json()) as InvoiceResponse[];
  expect(invoices.some((candidate) => candidate.id === invoice.id)).toBeTruthy();
  expect(invoices.some((candidate) => candidate.id === branchB.branchScopeInvoiceId)).toBeFalsy();

  const detailResponse = await request.get(`${apiURL}/invoices/${invoice.id}`);
  expect(detailResponse.status()).toBe(200);
  const detail = (await detailResponse.json()) as InvoiceResponse;
  expect(detail.id).toBe(invoice.id);
  expect(detail.payments).toEqual([]);
}

export async function branchAccountantCannotAccessBranchBPayments(request: APIRequestContext) {
  const apiURL = getApiURL();
  const { branchB, accountantCredentials } = getFixturesOrSkip();
  await authenticateApiRequest(request, accountantCredentials);

  expect(branchB.branchScopeInvoiceId, 'Branch B invoice fixture should exist').toBeTruthy();
  expect(branchB.branchScopePaymentId, 'Branch B payment fixture should exist').toBeTruthy();

  const detailResponse = await request.get(`${apiURL}/invoices/${branchB.branchScopeInvoiceId}`);
  expect(detailResponse.status()).toBe(404);

  const verifyResponse = await request.patch(
    `${apiURL}/invoices/${branchB.branchScopeInvoiceId}/payments/${branchB.branchScopePaymentId}/verify`,
  );
  expect(verifyResponse.status()).toBe(404);

  const rejectResponse = await request.patch(
    `${apiURL}/invoices/${branchB.branchScopeInvoiceId}/payments/${branchB.branchScopePaymentId}/reject`,
    { data: { rejectionReason: 'Branch scope proof' } },
  );
  expect(rejectResponse.status()).toBe(404);
}
