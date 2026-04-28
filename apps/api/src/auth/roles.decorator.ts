// RTE: Declares role requirements for NestJS route handlers and controllers.
// Boundary: metadata declaration only; guards own session loading and enforcement.
import { SetMetadata } from '@nestjs/common';
import { UserRole } from '@prisma/client';

export const ROLES_KEY = 'roles';

export function Roles(...roles: UserRole[]) {
  return SetMetadata(ROLES_KEY, roles);
}
