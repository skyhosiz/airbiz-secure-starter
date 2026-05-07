// RTE: Exposes read-only reporting endpoints through existing session and role guards.
// Boundary: HTTP validation and authorization only; report aggregation stays in ReportsService.
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsOptional, Matches } from 'class-validator';
import { JobStatus, UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { ReportsService } from './reports.service';

const REPORT_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];
const JOB_STATUS = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
type JobStatusInput = (typeof JOB_STATUS)[number];

class ServiceJobsSummaryQueryDto {
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  from?: string;

  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  to?: string;

  @IsOptional()
  @IsEnum(JOB_STATUS)
  status?: JobStatusInput;
}

@Controller('reports')
export class ReportsController {
  constructor(private readonly reports: ReportsService) {}

  @Get('service-jobs-summary/jobs')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...REPORT_ROLES)
  getServiceJobsSummaryJobs(@Req() request: AuthenticatedRequest, @Query() query: ServiceJobsSummaryQueryDto) {
    return this.reports.getServiceJobsSummaryJobs({
      branchId: request.user!.branchId,
      from: query.from,
      to: query.to,
      status: query.status as JobStatus | undefined,
    });
  }

  @Get('service-jobs-summary')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...REPORT_ROLES)
  getServiceJobsSummary(@Req() request: AuthenticatedRequest, @Query() query: ServiceJobsSummaryQueryDto) {
    return this.reports.getServiceJobsSummary({
      branchId: request.user!.branchId,
      from: query.from,
      to: query.to,
      status: query.status as JobStatus | undefined,
    });
  }
}
