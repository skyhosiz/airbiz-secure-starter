// RTE: Self-contained setup for service jobs summary report E2E fixtures.
// Boundary: seeds local/dev test rows only; no report API or UI code path changes.
import { uniqueSuffix } from '../self-contained-fixtures';
import {
  buildReportsServiceJobsSummaryCredentials,
  createReportJob,
  createReportsServiceJobsSummaryPrismaClient,
  createReportsUserFixture,
} from './fixtures';
import { assertReportsServiceJobsSummarySafetyGate } from './safety';
import { reportsServiceJobsSummaryState, setReportsServiceJobsSummaryBlocker } from './state';

async function createReportsServiceJobsSummaryFixtures() {
  const suffix = uniqueSuffix();
  const dispatcherCredentials = buildReportsServiceJobsSummaryCredentials('reports-dispatcher-e2e');
  const technicianCredentials = buildReportsServiceJobsSummaryCredentials('reports-technician-e2e');
  const branchBTechnicianCredentials = buildReportsServiceJobsSummaryCredentials('reports-branch-b-technician-e2e');
  const prisma = createReportsServiceJobsSummaryPrismaClient();

  try {
    await prisma.$transaction(async (transaction) => {
      const branchA = await transaction.branch.create({
        data: { id: `reports-branch-a-${suffix}`, name: `Reports Branch A ${suffix}` },
        select: { id: true },
      });
      const branchB = await transaction.branch.create({
        data: { id: `reports-branch-b-${suffix}`, name: `Reports Branch B ${suffix}` },
        select: { id: true },
      });
      reportsServiceJobsSummaryState.createdBranchIds.push(branchA.id, branchB.id);
      await createReportsUserFixture(transaction, branchA.id, 'DISPATCHER', dispatcherCredentials, `Reports E2E Dispatcher ${suffix}`);
      const branchATechnician = await createReportsUserFixture(transaction, branchA.id, 'TECHNICIAN', technicianCredentials, `Reports E2E Technician ${suffix}`);
      const branchBTechnician = await createReportsUserFixture(transaction, branchB.id, 'TECHNICIAN', branchBTechnicianCredentials, `Reports E2E Branch B Technician ${suffix}`);
      const scheduledJobId = await createReportJob(transaction, { branchId: branchA.id, technicianId: branchATechnician.id, status: 'SCHEDULED', scheduledStart: '2030-01-10', suffix });
      const completedJobId = await createReportJob(transaction, { branchId: branchA.id, technicianId: branchATechnician.id, status: 'COMPLETED', scheduledStart: '2030-01-11', suffix });
      const cancelledJobId = await createReportJob(transaction, { branchId: branchA.id, status: 'CANCELLED', scheduledStart: '2030-01-12', suffix });
      const overflowJobIds: string[] = [];
      for (let index = 0; index < 51; index++) {
        overflowJobIds.push(await createReportJob(transaction, {
          branchId: branchA.id,
          technicianId: branchATechnician.id,
          status: 'SCHEDULED',
          scheduledStart: '2030-01-20',
          suffix: `${suffix}-overflow-${index}`,
        }));
      }
      const branchBJobId = await createReportJob(transaction, { branchId: branchB.id, technicianId: branchBTechnician.id, status: 'SCHEDULED', scheduledStart: '2030-01-10', suffix });
      reportsServiceJobsSummaryState.fixture = {
        branchId: branchA.id,
        dispatcherCredentials,
        technicianCredentials,
        scheduledJobId,
        completedJobId,
        cancelledJobId,
        overflowJobIds,
        branchBJobId,
      };
    });
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupReportsServiceJobsSummaryFixtures() {
  const safetyBlocker = await assertReportsServiceJobsSummarySafetyGate();

  if (safetyBlocker) {
    setReportsServiceJobsSummaryBlocker(safetyBlocker);
    return;
  }

  try {
    await createReportsServiceJobsSummaryFixtures();
  } catch {
    setReportsServiceJobsSummaryBlocker('fixture-setup-failed');
  }
}
