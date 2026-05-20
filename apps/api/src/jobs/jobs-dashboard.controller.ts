// RTE: Exposes bounded dashboard job summary data through existing dispatcher guards.
// Boundary: HTTP authorization only; summary aggregation stays in JobsDashboardSummaryService.
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { JobsDashboardSummaryService } from './jobs-dashboard-summary.service';

const DASHBOARD_JOB_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

@Controller('jobs/dashboard-summary')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...DASHBOARD_JOB_ROLES)
export class JobsDashboardController {
  constructor(private readonly dashboardSummary: JobsDashboardSummaryService) {}

  @Get()
  getDashboardSummary(@Req() request: AuthenticatedRequest) {
    return this.dashboardSummary.getDashboardSummary(request.user!.branchId);
  }
}
