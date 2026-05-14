// RTE: Fixture setup for MFA recovery code E2E.
// Boundary: seeds local/dev auth fixtures only; no app MFA behavior changes.
import {
  buildMfaRecoveryCodeCredentials,
  createMfaRecoveryCodePrismaClient,
  createMfaRecoveryUserFixture,
  uniqueMfaRecoveryCodeSuffix,
} from './fixtures';
import { assertMfaRecoveryCodeSafetyGate } from './safety';
import { mfaRecoveryCodeState, setMfaRecoveryCodeBlocker } from './state';

export async function createMfaRecoveryCodeFixtures() {
  const prisma = createMfaRecoveryCodePrismaClient();
  const suffix = uniqueMfaRecoveryCodeSuffix();
  const branchId = `mfa-recovery-${suffix}`;
  const ownerCredentials = buildMfaRecoveryCodeCredentials('mfa-recovery-owner');
  const adminCredentials = buildMfaRecoveryCodeCredentials('mfa-recovery-admin');
  const dispatcherCredentials = buildMfaRecoveryCodeCredentials('mfa-recovery-dispatcher');
  const technicianCredentials = buildMfaRecoveryCodeCredentials('mfa-recovery-technician');

  try {
    const branch = await prisma.branch.create({ data: { id: branchId, name: `MFA Recovery ${suffix}` }, select: { id: true } });
    mfaRecoveryCodeState.branchId = branch.id;
    mfaRecoveryCodeState.createdBranchIds.push(branch.id);

    const owner = await createMfaRecoveryUserFixture(prisma, branch.id, 'OWNER', ownerCredentials);
    const admin = await createMfaRecoveryUserFixture(prisma, branch.id, 'ADMIN', adminCredentials);
    const dispatcher = await createMfaRecoveryUserFixture(prisma, branch.id, 'DISPATCHER', dispatcherCredentials);
    const technician = await createMfaRecoveryUserFixture(prisma, branch.id, 'TECHNICIAN', technicianCredentials);

    mfaRecoveryCodeState.owner = { userId: owner.id, email: owner.email, password: ownerCredentials.password };
    mfaRecoveryCodeState.admin = { userId: admin.id, email: admin.email, password: adminCredentials.password };
    mfaRecoveryCodeState.dispatcher = { userId: dispatcher.id, email: dispatcher.email, password: dispatcherCredentials.password };
    mfaRecoveryCodeState.technician = { userId: technician.id, email: technician.email, password: technicianCredentials.password };
  } finally {
    await prisma.$disconnect();
  }
}

export async function setupMfaRecoveryCodeFixtures() {
  const safetyBlocker = await assertMfaRecoveryCodeSafetyGate();

  if (safetyBlocker) {
    setMfaRecoveryCodeBlocker(safetyBlocker);
    return;
  }

  try {
    await createMfaRecoveryCodeFixtures();
  } catch {
    setMfaRecoveryCodeBlocker('fixture-create-failed');
  }
}
