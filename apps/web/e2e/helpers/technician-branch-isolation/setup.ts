// RTE: Self-contained setup for SEC-01 technician branch-isolation E2E.
// Boundary: seeds local/dev rows only; no app behavior changes.
import {
  buildStaffCredentials,
  buildTechnicianCredentials,
  createBranchFixture,
  createTechnicianBranchIsolationPrismaClient,
  createUserFixture,
} from './fixtures';
import { assertTechnicianBranchIsolationSafetyGate } from './safety';
import { setTechnicianBranchIsolationBlocker, technicianBranchIsolationState } from './state';
import { uniqueSuffix } from '../self-contained-fixtures';

export async function setupTechnicianBranchIsolationFixtures() {
  const safetyBlocker = await assertTechnicianBranchIsolationSafetyGate();
  if (safetyBlocker) {
    setTechnicianBranchIsolationBlocker(safetyBlocker);
    return;
  }

  const suffix = uniqueSuffix();
  const branchAId = `sec01-branch-a-${suffix}`;
  const branchBId = `sec01-branch-b-${suffix}`;
  const staffCredentials = buildStaffCredentials();
  const branchATechnicianCredentials = buildTechnicianCredentials('branch-a');
  const branchBTechnicianCredentials = buildTechnicianCredentials('branch-b');
  const prisma = createTechnicianBranchIsolationPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({ data: { id: branchAId, name: `SEC01 Branch A ${suffix}` }, select: { id: true } });
      const branchB = await transaction.branch.create({ data: { id: branchBId, name: `SEC01 Branch B ${suffix}` }, select: { id: true } });
      technicianBranchIsolationState.createdBranchIds.push(branchA.id, branchB.id);

      for (const role of ['OWNER', 'ADMIN', 'DISPATCHER'] as const) {
        await createUserFixture(transaction, branchA.id, role, staffCredentials[role], `SEC01 ${role} ${suffix}`);
      }

      const branchATech = await createUserFixture(transaction, branchA.id, 'TECHNICIAN', branchATechnicianCredentials, `SEC01 Branch A Tech ${suffix}`);
      const branchBTech = await createUserFixture(transaction, branchB.id, 'TECHNICIAN', branchBTechnicianCredentials, `SEC01 Branch B Tech ${suffix}`);
      technicianBranchIsolationState.branchA = await createBranchFixture(transaction, branchA.id, 'A', branchATech.id, suffix);
      technicianBranchIsolationState.branchB = await createBranchFixture(transaction, branchB.id, 'B', branchBTech.id, suffix);
      technicianBranchIsolationState.staffCredentials = staffCredentials;
      technicianBranchIsolationState.branchATechnicianCredentials = branchATechnicianCredentials;
      technicianBranchIsolationState.branchBTechnicianCredentials = branchBTechnicianCredentials;
    });
  } catch {
    setTechnicianBranchIsolationBlocker('fixture-setup-failed');
  } finally {
    await prisma.$disconnect();
  }
}
