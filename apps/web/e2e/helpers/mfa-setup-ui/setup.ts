// RTE: Fixture setup for MFA setup UI E2E.
// Boundary: seeds local/dev auth fixtures only; no app MFA behavior changes.
import {
  buildMfaSetupUiCredentials,
  createMfaSetupUiPrismaClient,
  createMfaSetupUiUserFixture,
  uniqueMfaSetupUiSuffix,
} from './fixtures';
import { assertMfaSetupUiSafetyGate } from './safety';
import { mfaSetupUiState, setMfaSetupUiBlocker } from './state';

export async function createMfaSetupUiFixtures() {
  const prisma = createMfaSetupUiPrismaClient();
  const suffix = uniqueMfaSetupUiSuffix();
  const branchId = `mfa-setup-ui-${suffix}`;
  const ownerCredentials = buildMfaSetupUiCredentials('mfa-setup-owner');
  const adminCredentials = buildMfaSetupUiCredentials('mfa-setup-admin');
  const dispatcherCredentials = buildMfaSetupUiCredentials('mfa-setup-dispatcher');
  const technicianCredentials = buildMfaSetupUiCredentials('mfa-setup-technician');

  try {
    const branch = await prisma.branch.create({
      data: {
        id: branchId,
        name: `MFA Setup UI ${suffix}`,
      },
      select: { id: true },
    });
    mfaSetupUiState.branchId = branch.id;
    mfaSetupUiState.createdBranchIds.push(branch.id);

    const owner = await createMfaSetupUiUserFixture(prisma, branch.id, 'OWNER', ownerCredentials);
    const admin = await createMfaSetupUiUserFixture(prisma, branch.id, 'ADMIN', adminCredentials);
    const dispatcher = await createMfaSetupUiUserFixture(prisma, branch.id, 'DISPATCHER', dispatcherCredentials);
    const technician = await createMfaSetupUiUserFixture(prisma, branch.id, 'TECHNICIAN', technicianCredentials);

    mfaSetupUiState.owner = { userId: owner.id, email: owner.email, password: ownerCredentials.password };
    mfaSetupUiState.admin = { userId: admin.id, email: admin.email, password: adminCredentials.password };
    mfaSetupUiState.dispatcher = { userId: dispatcher.id, email: dispatcher.email, password: dispatcherCredentials.password };
    mfaSetupUiState.technician = { userId: technician.id, email: technician.email, password: technicianCredentials.password };
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupMfaSetupUiFixtures() {
  const safetyBlocker = await assertMfaSetupUiSafetyGate();

  if (safetyBlocker) {
    setMfaSetupUiBlocker(safetyBlocker);
    return;
  }

  try {
    await createMfaSetupUiFixtures();
  } catch {
    setMfaSetupUiBlocker('fixture-setup-failed');
  }
}
