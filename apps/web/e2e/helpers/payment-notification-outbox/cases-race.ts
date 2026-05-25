// RTE: Payment review race-safety proof for verify-vs-reject transitions.
// Boundary: E2E assertion only; does not add payment automation or workers.
import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { authenticateApiRequest, getApiURL } from '../auth';
import { createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { expectSanitizedEvent } from './assertions';
import { getFixturesOrSkip } from './fixtures';
import { createInvoiceFixture } from './invoice-fixtures';
import { createPendingPaymentFixture } from './payment-fixtures';
import type { PrismaClientLike } from './prisma-types';
import { findEvents, getInvoiceState } from './queries';
import type { PaymentFixture } from './types';

type LockCountRow = { count: number | bigint | string };
async function createRacePayment(branchId: string): Promise<PaymentFixture> {
  const prisma = createPrismaClient<PrismaClientLike>();
  const suffix = uniqueSuffix();

  try {
    const invoice = await createInvoiceFixture(prisma, branchId, suffix, 'RACE');
    return createPendingPaymentFixture(prisma, invoice, `race-${suffix}`);
  } finally {
    await prisma.$disconnect();
  }
}

async function waitForBlockedPaymentUpdates(prisma: PrismaClientLike) {
  const deadline = Date.now() + 5000;

  while (Date.now() < deadline) {
    const rows = await prisma.$queryRawUnsafe<LockCountRow[]>(
      `SELECT count(*)::int AS count FROM pg_stat_activity WHERE datname = current_database() AND wait_event_type = 'Lock' AND query ILIKE '%"Payment"%'`,
    );

    if (Number(rows[0]?.count ?? 0) >= 2) {
      return;
    }

    await new Promise((resolve) => setTimeout(resolve, 50));
  }

  throw new Error('payment review race setup did not block both transitions');
}

export async function requireConcurrentReviewTransitionIsAtomic(request: APIRequestContext) {
  const { ownerCredentials, publicUploadInvoice } = getFixturesOrSkip();
  const apiURL = getApiURL();
  const identity = await authenticateApiRequest(request, ownerCredentials);
  const payment = await createRacePayment(publicUploadInvoice.branchId);
  const prisma = createPrismaClient<PrismaClientLike>();
  let pendingResponses: Array<Promise<APIResponse>> = [];

  try {
    await prisma.$transaction(async (transaction) => {
      await transaction.$queryRawUnsafe('SELECT id FROM "Payment" WHERE id = $1 FOR UPDATE', payment.paymentId);
      pendingResponses = [
        request.patch(`${apiURL}/invoices/${payment.invoiceId}/payments/${payment.paymentId}/verify`),
        request.patch(`${apiURL}/invoices/${payment.invoiceId}/payments/${payment.paymentId}/reject`, {
          data: { rejectionReason: 'Concurrent review proof' },
        }),
      ];
      await waitForBlockedPaymentUpdates(prisma);
    });
  } finally {
    await prisma.$disconnect();
  }

  const [verifyResponse, rejectResponse] = await Promise.all(pendingResponses);
  const successCount = [verifyResponse, rejectResponse].filter((response) => response.status() === 200).length;
  expect(successCount).toBe(1);
  expect([verifyResponse.status(), rejectResponse.status()].filter((status) => status === 400)).toHaveLength(1);

  const state = await getInvoiceState(payment.invoiceId);
  const events = await findEvents({ branchId: payment.branchId, entityType: 'PAYMENT', entityId: payment.paymentId });
  const verifiedEvents = events.filter((event) => event.type === 'PAYMENT_VERIFIED');
  const rejectedEvents = events.filter((event) => event.type === 'PAYMENT_REJECTED');
  expect(verifiedEvents.length + rejectedEvents.length).toBe(1);

  if (verifyResponse.status() === 200) {
    expect(state?.status).toBe('PAID');
    expect(state?.payments[0]?.status).toBe('VERIFIED');
    expect(verifiedEvents).toHaveLength(1);
    expect(verifiedEvents[0].createdByUserId).toBe(identity.id);
    expect(rejectedEvents).toHaveLength(0);
  } else {
    expect(state?.status).toBe('ISSUED');
    expect(state?.payments[0]?.status).toBe('REJECTED');
    expect(rejectedEvents).toHaveLength(1);
    expect(rejectedEvents[0].createdByUserId).toBe(identity.id);
    expect(verifiedEvents).toHaveLength(0);
  }

  expectSanitizedEvent((verifiedEvents[0] ?? rejectedEvents[0])!);
  expect((await request.patch(`${apiURL}/invoices/${payment.invoiceId}/payments/${payment.paymentId}/verify`)).status()).toBe(400);
  const replayReject = await request.patch(`${apiURL}/invoices/${payment.invoiceId}/payments/${payment.paymentId}/reject`, {
    data: { rejectionReason: 'Duplicate review proof' },
  });
  expect(replayReject.status()).toBe(400);
  expect(await findEvents({ branchId: payment.branchId, entityType: 'PAYMENT', entityId: payment.paymentId })).toHaveLength(1);
}
