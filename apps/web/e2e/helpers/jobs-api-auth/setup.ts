// RTE: Self-contained setup for jobs API auth E2E fixtures.
// Boundary: seeds local/dev test rows only; no jobs API code path changes.
import { uniqueSuffix } from '../self-contained-fixtures';
import { createCustomerSearchOverflowFixtures } from './customer-overflow';
import { buildJobsApiCredentials, createJobsApiPrismaClient, createJobsApiUserFixture, createJobsBranchFixture } from './fixtures';
import { assertJobsApiAuthSafetyGate } from './safety';
import { jobsApiAuthState, setJobsApiAuthBlocker } from './state';

export async function createJobsApiAuthFixtures() {
  const suffix = uniqueSuffix();
  const branchAId = `branch-a-e2e-${suffix}`;
  const branchBId = `branch-b-e2e-${suffix}`;
  const dispatcherCredentials = buildJobsApiCredentials('dispatcher-e2e');
  const technicianCredentials = buildJobsApiCredentials('technician-e2e');
  const branchBTechnicianCredentials = buildJobsApiCredentials('branch-b-user-e2e');
  const prisma = createJobsApiPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: branchAId, name: `Branch A E2E ${suffix}` },
        select: { id: true },
      });
      jobsApiAuthState.createdBranchIds.push(branchA.id);

      const branchB = await transaction.branch.create({
        data: { id: branchBId, name: `Branch B E2E ${suffix}` },
        select: { id: true },
      });
      jobsApiAuthState.createdBranchIds.push(branchB.id);

      await createJobsApiUserFixture(
        transaction,
        branchA.id,
        'DISPATCHER',
        dispatcherCredentials,
        `Jobs E2E Dispatcher ${suffix}`,
      );
      const branchATechnician = await createJobsApiUserFixture(
        transaction,
        branchA.id,
        'TECHNICIAN',
        technicianCredentials,
        `Jobs E2E Technician ${suffix}`,
      );
      const branchBTechnician = await createJobsApiUserFixture(
        transaction,
        branchB.id,
        'TECHNICIAN',
        branchBTechnicianCredentials,
        `Jobs E2E Branch B Technician ${suffix}`,
      );

      jobsApiAuthState.branchA = await createJobsBranchFixture(transaction, branchA.id, 'Branch A', branchATechnician.id, suffix);
      jobsApiAuthState.branchB = await createJobsBranchFixture(transaction, branchB.id, 'Branch B', branchBTechnician.id, suffix);
      await createCustomerSearchOverflowFixtures(transaction, branchA.id, suffix);
      jobsApiAuthState.dispatcherCredentials = dispatcherCredentials;
      jobsApiAuthState.technicianCredentials = technicianCredentials;
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupJobsApiAuthFixtures() {
  const safetyBlocker = await assertJobsApiAuthSafetyGate();

  if (safetyBlocker) {
    setJobsApiAuthBlocker(safetyBlocker);
    return;
  }

  try {
    await createJobsApiAuthFixtures();
  } catch {
    setJobsApiAuthBlocker('fixture-setup-failed');
  }
}
