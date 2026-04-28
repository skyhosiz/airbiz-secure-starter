// RTE: Verifies the signed API session cookie and attaches the active minimal identity to Nest requests.
// Boundary: authentication only; role authorization stays in RolesGuard.
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import type { Request } from 'express';
import type { AuthIdentity } from './auth.service';
import { AuthService } from './auth.service';
import { readAuthSessionCookie } from './session-cookie';

export type AuthenticatedRequest = Request & {
  user?: AuthIdentity;
};

@Injectable()
export class SessionAuthGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  async canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const session = readAuthSessionCookie(request);

    if (!session) {
      throw new UnauthorizedException('authentication required');
    }

    const identity = await this.auth.findActiveIdentity(session.userId);

    if (!identity) {
      throw new UnauthorizedException('authentication required');
    }

    request.user = identity;
    return true;
  }
}
