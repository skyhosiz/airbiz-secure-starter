// RTE: Self-contained setup for reminders API auth E2E fixtures.
// Boundary: seeds local/dev test rows only; no reminder API code path changes.
import { randomBytes } from 'node:crypto';
import { buildCredentials, createPrismaClient, uniqueSuffix } from '../self-contained-fixtures';
import { createInvoiceFixture, createJobReminderFixture, createUserFixture } from './fixtures';
import { assertRemindersApiAuthSafetyGate } from './safety';
import { remindersApiAuthState, setRemindersApiAuthBlocker } from './state';
import type { JobStatus, PrismaClientLike } from './types';

const jobFixtures: Array<{ key: string; label: string; status: JobStatus; hours: number; hasLine: boolean }> = [
  { key: 'upcoming', label: 'upcoming', status: 'SCHEDULED', hours: 2, hasLine: true },
  { key: 'missingLine', label: 'missing-line', status: 'SCHEDULED', hours: 3, hasLine: false },
  { key: 'completed', label: 'completed', status: 'COMPLETED', hours: 4, hasLine: true },
  { key: 'cancelled', label: 'cancelled', status: 'CANCELLED', hours: 5, hasLine: true },
  { key: 'enRoute', label: 'en-route', status: 'EN_ROUTE', hours: 6, hasLine: true },
  { key: 'inProgress', label: 'in-progress', status: 'IN_PROGRESS', hours: 7, hasLine: true },
  { key: 'pastScheduled', label: 'past', status: 'SCHEDULED', hours: -1, hasLine: true },
];

export async function createRemindersApiAuthFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `reminder-branch-a-${suffix}`;
  const branchBId = `reminder-branch-b-${suffix}`;
  const ownerCredentials = buildCredentials('owner-reminders-api');
  const adminCredentials = buildCredentials('admin-reminders-api');
  const technicianCredentials = buildCredentials('technician-reminders-api');
  const fullLineUserId = `U${randomBytes(16).toString('hex')}`;
  const prisma = createPrismaClient<PrismaClientLike>();
  remindersApiAuthState.fullLineUserId = fullLineUserId;
  remindersApiAuthState.fullPhone = `089${randomBytes(4).toString('hex').slice(0, 7)}`;

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `Reminder Branch A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `Reminder Branch B ${suffix}` }, select: { id: true } });
      remindersApiAuthState.createdBranchIds.push(branchA.id, branchB.id);
      await createUserFixture(transaction, branchA.id, 'OWNER', ownerCredentials, `Reminder Owner ${suffix}`);
      await createUserFixture(transaction, branchA.id, 'ADMIN', adminCredentials, `Reminder Admin ${suffix}`);
      await createUserFixture(transaction, branchA.id, 'TECHNICIAN', technicianCredentials, `Reminder Technician ${suffix}`);
      const issuedInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'issued', 'ISSUED', fullLineUserId);
      const overdueInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'missing-line', 'OVERDUE', null);
      const paidInvoice = await createInvoiceFixture(transaction, branchA.id, suffix, 'paid', 'PAID', fullLineUserId);
      const branchBInvoice = await createInvoiceFixture(transaction, branchB.id, suffix, 'branch-b', 'ISSUED', fullLineUserId);
      const jobs = new Map<string, Awaited<ReturnType<typeof createJobReminderFixture>>>();
      for (const fixture of jobFixtures) {
        jobs.set(
          fixture.key,
          await createJobReminderFixture(
            transaction,
            branchA.id,
            suffix,
            fixture.label,
            fixture.status,
            new Date(Date.now() + fixture.hours * 60 * 60 * 1000),
            fixture.hasLine ? fullLineUserId : null,
          ),
        );
      }
      const branchBJob = await createJobReminderFixture(transaction, branchB.id, suffix, 'branch-b', 'SCHEDULED', new Date(Date.now() + 2 * 60 * 60 * 1000), fullLineUserId);
      Object.assign(remindersApiAuthState, {
        branchAIssuedInvoiceId: issuedInvoice.id,
        branchAIssuedInvoiceNumber: issuedInvoice.invoiceNumber,
        branchAOverdueInvoiceId: overdueInvoice.id,
        branchAPaidInvoiceId: paidInvoice.id,
        branchBInvoiceNumber: branchBInvoice.invoiceNumber,
        branchAUpcomingJobId: jobs.get('upcoming')?.id ?? null,
        branchAMissingLineJobId: jobs.get('missingLine')?.id ?? null,
        branchACompletedJobId: jobs.get('completed')?.id ?? null,
        branchACancelledJobId: jobs.get('cancelled')?.id ?? null,
        branchAEnRouteJobId: jobs.get('enRoute')?.id ?? null,
        branchAInProgressJobId: jobs.get('inProgress')?.id ?? null,
        branchAPastScheduledJobId: jobs.get('pastScheduled')?.id ?? null,
        branchBJobServiceType: branchBJob.serviceType,
        branchAUpcomingJobServiceType: jobs.get('upcoming')?.serviceType ?? null,
        branchAUpcomingJobLocationLabel: jobs.get('upcoming')?.locationLabel ?? null,
        ownerCredentials,
        adminCredentials,
        technicianCredentials,
      });
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupRemindersApiAuthFixtures() {
  const safetyBlocker = await assertRemindersApiAuthSafetyGate();

  if (safetyBlocker) {
    setRemindersApiAuthBlocker(safetyBlocker);
    return;
  }

  try {
    await createRemindersApiAuthFixtures();
  } catch {
    setRemindersApiAuthBlocker('fixture-setup-failed');
  }
}
