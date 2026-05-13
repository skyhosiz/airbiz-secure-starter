// RTE: Shared cleanup primitive for invoice/payment E2E fixture rows.
// Boundary: deletes only tracked fixture ids using supplied local/dev Prisma client.
import type { PaymentFixturePrismaClientLike } from './payment-e2e-fixture-prisma';
import type { CleanupOptions, PaymentFixtureIds } from './payment-e2e-fixture-types';

export async function deleteCreatedPaymentFixtureRows(
  prisma: PaymentFixturePrismaClientLike,
  ids: PaymentFixtureIds,
  options: CleanupOptions = {},
) {
  if (options.deleteAuditLogs && prisma.auditLog) {
    const createdEntityIds = [
      ...ids.createdBranchIds,
      ...ids.createdUserIds,
      ...ids.createdCustomerIds,
      ...ids.createdServiceLocationIds,
      ...ids.createdJobIds,
      ...ids.createdInvoiceIds,
      ...ids.createdPaymentIds,
      ...(ids.createdPaymentIntentIds ?? []),
    ];

    await prisma.auditLog.deleteMany({
      where: {
        OR: [
          { userId: { in: ids.createdUserIds } },
          { entityId: { in: createdEntityIds } },
        ],
      },
    });
  }

  if (options.deleteNotificationEvents && prisma.notificationEvent) {
    await prisma.notificationEvent.deleteMany({ where: { branchId: { in: ids.createdBranchIds } } });
  }

  if (options.deleteJobPhotos && prisma.jobPhoto) {
    await prisma.jobPhoto.deleteMany({ where: { jobId: { in: ids.createdJobIds } } });
  }

  if (options.deletePaymentIntents && prisma.paymentIntent) {
    await prisma.paymentIntent.deleteMany({ where: { id: { in: ids.createdPaymentIntentIds ?? [] } } });
  }

  if (options.paymentDeleteMode === 'invoiceIds') {
    await prisma.payment.deleteMany({ where: { invoiceId: { in: ids.createdInvoiceIds } } });
  } else {
    const discoveredPayments =
      options.includePaymentsByInvoice && prisma.payment.findMany
        ? await prisma.payment.findMany({ where: { invoiceId: { in: ids.createdInvoiceIds } }, select: { id: true } })
        : [];
    const paymentIds = Array.from(new Set([...ids.createdPaymentIds, ...discoveredPayments.map((payment) => payment.id)]));
    await prisma.payment.deleteMany({ where: { id: { in: paymentIds } } });
  }

  await prisma.invoice.deleteMany({ where: { id: { in: ids.createdInvoiceIds } } });
  await prisma.job.deleteMany({ where: { id: { in: ids.createdJobIds } } });
  await prisma.serviceLocation.deleteMany({ where: { id: { in: ids.createdServiceLocationIds } } });
  await prisma.customer.deleteMany({ where: { id: { in: ids.createdCustomerIds } } });
  await prisma.user.deleteMany({ where: { id: { in: ids.createdUserIds } } });
  await prisma.branch.deleteMany({ where: { id: { in: ids.createdBranchIds } } });
}
