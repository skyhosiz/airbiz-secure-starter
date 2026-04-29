// RTE: Enforces session-based ownership for technician workflow routes.
// Boundary: technician route authorization only; it must not fetch jobs or mutate data.
import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import type { AuthenticatedRequest } from '../auth/session-auth.guard';

const TECHNICIAN_READ_ROLES = new Set<UserRole>([UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER]);

function getTechnicianIdParam(request: AuthenticatedRequest) {
  const technicianId = request.params?.technicianId;
  return typeof technicianId === 'string' ? technicianId : null;
}

function isOwnTechnicianRoute(request: AuthenticatedRequest) {
  const technicianId = getTechnicianIdParam(request);
  return Boolean(technicianId && request.user?.role === UserRole.TECHNICIAN && request.user.id === technicianId);
}

@Injectable()
export class TechnicianReadAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const role = request.user?.role;

    if (role && TECHNICIAN_READ_ROLES.has(role)) {
      return true;
    }

    if (isOwnTechnicianRoute(request)) {
      return true;
    }

    throw new ForbiddenException('forbidden');
  }
}

@Injectable()
export class TechnicianMutationAccessGuard implements CanActivate {
  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    if (isOwnTechnicianRoute(request)) {
      return true;
    }

    throw new ForbiddenException('forbidden');
  }
}
