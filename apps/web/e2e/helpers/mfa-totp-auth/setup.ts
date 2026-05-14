// RTE: MFA TOTP auth E2E fixture setup.
// Boundary: safety-gated local/dev fixture setup only; no production auth bypass.
import { buildCredentials, uniqueSuffix } from './credentials';
import { createUserFixture } from './fixtures';
import { createMfaTotpPrismaClient } from './prisma';
import { assertFixtureSafetyGate } from './safety';
import { setSetupBlocker, setupState } from './state';

export async function setupMfaTotpAuthFixtures() {
  const safetyBlocker = await assertFixtureSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  const prisma = createMfaTotpPrismaClient();
  const suffix = uniqueSuffix();
  const branchId = `mfa-e2e-${suffix}`;
  const ownerCredentials = buildCredentials('mfa-owner-e2e');
  const dispatcherCredentials = buildCredentials('mfa-dispatcher-e2e');
  const technicianCredentials = buildCredentials('mfa-technician-e2e');

  try {
    const branch = await prisma.branch.create({
      data: { id: branchId, name: `MFA E2E ${suffix}` },
      select: { id: true },
    });
    setupState.branchId = branch.id;
    setupState.createdBranchIds.push(branch.id);

    const owner = await createUserFixture(prisma, branch.id, 'OWNER', ownerCredentials);
    const dispatcher = await createUserFixture(prisma, branch.id, 'DISPATCHER', dispatcherCredentials);
    const technician = await createUserFixture(prisma, branch.id, 'TECHNICIAN', technicianCredentials);

    setupState.owner = {
      userId: owner.id,
      email: owner.email,
      password: ownerCredentials.password,
      totpSecret: null,
    };
    setupState.dispatcher = {
      userId: dispatcher.id,
      email: dispatcher.email,
      password: dispatcherCredentials.password,
    };
    setupState.technician = {
      userId: technician.id,
      email: technician.email,
      password: technicianCredentials.password,
    };
  } catch {
    setSetupBlocker('fixture-create-failed');
  } finally {
    await prisma.$disconnect();
  }
}
