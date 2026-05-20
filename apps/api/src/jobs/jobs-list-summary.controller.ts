// RTE: Exposes bounded /jobs page summary data through existing dispatcher guards.
// Boundary: HTTP authorization only; branch-scoped aggregation stays in JobsListSummaryService.
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { JobsListSummaryService } from './jobs-list-summary.service';

const JOB_LIST_SUMMARY_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

@Controller('jobs/list-summary')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...JOB_LIST_SUMMARY_ROLES)
export class JobsListSummaryController {
  constructor(private readonly listSummary: JobsListSummaryService) {}

  @Get()
  getListSummary(@Req() request: AuthenticatedRequest) {
    return this.listSummary.getListSummary(request.user!.branchId);
  }
}
