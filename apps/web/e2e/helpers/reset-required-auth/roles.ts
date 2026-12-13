// RTE: Reset-required auth E2E role enum guard.
// Boundary: validates local Prisma client enum availability only.
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { getRepoRoot } from '../safety-gate';
import type { UserRole } from './types';

function readPrismaUserRoles() {
  const prismaModulePath = join(getRepoRoot(), 'apps/api/node_modules/@prisma/client');
  const loadModule = createRequire(join(getRepoRoot(), 'apps/api/package.json'));
  const prismaModule = loadModule(prismaModulePath) as { UserRole?: Record<string, string> };

  return prismaModule.UserRole ?? {};
}

export function verifyRequiredRoleEnumValues() {
  const roles = readPrismaUserRoles();
  const requiredRoles: UserRole[] = ['OWNER', 'DISPATCHER', 'TECHNICIAN'];
  const missingRoles = requiredRoles.filter((role) => roles[role] !== role);

  if (missingRoles.length > 0) {
    return `role-enum-missing: ${missingRoles.join(', ')}`;
  }

  return null;
}
