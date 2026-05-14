// RTE: Reset-required auth E2E user fixture setup.
// Boundary: creates unique local/dev users only after the caller passes safety gates.
import { RESET_OWNER_BRANCH_ID } from './constants';
import { buildUniqueLoginFixtureIdentity, buildUniqueResetFixtureIdentity } from './credentials';
import { createUserFixture } from './fixtures';
import type { PrismaClientLike } from './prisma-types';
import { verifyRequiredRoleEnumValues } from './roles';
import { setSetupBlocker, setupState } from './state';

export async function createResetRequiredAuthUsers(prisma: PrismaClientLike) {
  const identity = buildUniqueResetFixtureIdentity();
  const dispatcherIdentity = buildUniqueLoginFixtureIdentity('reset-dispatcher-e2e');
  const technicianIdentity = buildUniqueLoginFixtureIdentity('reset-technician-e2e');
  const roleBlocker = verifyRequiredRoleEnumValues();

  if (roleBlocker) {
    setSetupBlocker(roleBlocker);
    return null;
  }

  const branch = await prisma.branch.findUnique({ where: { id: RESET_OWNER_BRANCH_ID }, select: { id: true } });
  if (!branch) {
    setSetupBlocker('branch-missing: dev-test-branch');
    return null;
  }

  const owner = await createUserFixture(
    prisma,
    setupState.createdUserIds,
    branch.id,
    'OWNER',
    identity.email,
    identity.temporaryPassword,
    'Reset Owner E2E',
  );
  const dispatcher = await createUserFixture(
    prisma,
    setupState.createdUserIds,
    branch.id,
    'DISPATCHER',
    dispatcherIdentity.email,
    dispatcherIdentity.password,
    'Reset Dispatcher E2E',
  );
  const technician = await createUserFixture(
    prisma,
    setupState.createdUserIds,
    branch.id,
    'TECHNICIAN',
    technicianIdentity.email,
    technicianIdentity.password,
    'Reset Technician E2E',
  );

  setupState.resetFixture = {
    userId: owner.id,
    email: owner.email,
    temporaryPassword: identity.temporaryPassword,
    newPassword: identity.newPassword,
    staleCookieHeader: '',
    staleCookieBrowserValue: '',
  };
  setupState.dispatcherFixture = {
    userId: dispatcher.id,
    email: dispatcher.email,
    password: dispatcherIdentity.password,
    role: 'DISPATCHER',
  };
  setupState.technicianFixture = {
    userId: technician.id,
    email: technician.email,
    password: technicianIdentity.password,
    role: 'TECHNICIAN',
  };

  return { identity, owner };
}
