// RTE: Exposes protected reminder dry-run previews for staff.
// Boundary: dry-run only; must not send LINE messages, use LINE tokens, or persist a queue.
import { BadRequestException, Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { RemindersService } from './reminders.service';

const REMINDER_ROLES = [UserRole.OWNER, UserRole.ADMIN];

@Controller('reminders')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...REMINDER_ROLES)
export class RemindersController {
  constructor(private readonly reminders: RemindersService) {}

  @Get('dry-run')
  dryRun(@Req() request: AuthenticatedRequest, @Query('type') type?: string) {
    if (type !== 'invoice' && type !== 'job') {
      throw new BadRequestException('type must be invoice or job');
    }

    return this.reminders.buildDryRun(request.user!.branchId, type);
  }
}
