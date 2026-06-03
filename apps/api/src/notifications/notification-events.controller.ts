// RTE: Exposes protected internal notification event outbox metadata for staff.
// Boundary: read-only metadata; no raw payloads, public access, LINE sends, or retries.
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { NotificationEventsReadService } from './notification-events-read.service';

const NOTIFICATION_EVENT_READ_ROLES = [UserRole.OWNER, UserRole.ADMIN];

@Controller('notifications/events')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...NOTIFICATION_EVENT_READ_ROLES)
export class NotificationEventsController {
  constructor(private readonly notificationEvents: NotificationEventsReadService) {}

  @Get()
  list(
    @Req() request: AuthenticatedRequest,
    @Query('status') status?: string,
    @Query('type') type?: string,
    @Query('limit') limit?: string,
  ) {
    return this.notificationEvents.listBranchEvents(request.user!.branchId, { status, type, limit });
  }
}
