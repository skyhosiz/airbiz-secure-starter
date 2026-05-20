// RTE: Builds bounded read-only dashboard summaries for dispatcher operations.
// Boundary: dashboard read queries only; must not mutate jobs or broaden branch scope.
import { Injectable } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const ACTIVE_JOB_STATUSES = [JobStatus.EN_ROUTE, JobStatus.IN_PROGRESS];
const DASHBOARD_JOB_LIMIT = 10;
const RECENT_JOB_LIMIT = 5;
const JOB_STATUSES = [
  JobStatus.SCHEDULED,
  JobStatus.EN_ROUTE,
  JobStatus.IN_PROGRESS,
  JobStatus.COMPLETED,
  JobStatus.CANCELLED,
] as const;

const DASHBOARD_JOB_SELECT = {
  id: true,
  status: true,
  serviceType: true,
  scheduledStart: true,
  customer: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  technician: {
    select: { fullName: true },
  },
} satisfies Prisma.JobSelect;

@Injectable()
export class JobsDashboardSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getDashboardSummary(branchId: string) {
    const activeWhere: Prisma.JobWhereInput = {
      branchId,
      status: { in: ACTIVE_JOB_STATUSES },
    };
    const unassignedWhere: Prisma.JobWhereInput = {
      branchId,
      technicianId: null,
    };

    const [totalJobs, statusGroups, activeJobCount, unassignedJobCount, activeJobs, unassignedJobs, recentJobs] =
      await Promise.all([
        this.prisma.job.count({ where: { branchId } }),
        this.prisma.job.groupBy({
          by: ['status'],
          where: { branchId },
          _count: { _all: true },
        }),
        this.prisma.job.count({ where: activeWhere }),
        this.prisma.job.count({ where: unassignedWhere }),
        this.prisma.job.findMany({
          where: activeWhere,
          orderBy: { scheduledStart: 'desc' },
          take: DASHBOARD_JOB_LIMIT,
          select: DASHBOARD_JOB_SELECT,
        }),
        this.prisma.job.findMany({
          where: unassignedWhere,
          orderBy: { scheduledStart: 'desc' },
          take: DASHBOARD_JOB_LIMIT,
          select: DASHBOARD_JOB_SELECT,
        }),
        this.prisma.job.findMany({
          where: { branchId },
          orderBy: { scheduledStart: 'desc' },
          take: RECENT_JOB_LIMIT,
          select: DASHBOARD_JOB_SELECT,
        }),
      ]);

    const byStatus = Object.fromEntries(JOB_STATUSES.map((status) => [status, 0])) as Record<JobStatus, number>;

    for (const group of statusGroups) {
      byStatus[group.status] = group._count._all;
    }

    return {
      totalJobs,
      byStatus,
      activeJobCount,
      unassignedJobCount,
      activeJobs,
      unassignedJobs,
      recentJobs,
    };
  }
}
