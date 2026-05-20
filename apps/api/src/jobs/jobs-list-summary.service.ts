// RTE: Builds bounded read-only list summaries for the dispatcher jobs page.
// Boundary: /jobs page read queries only; must not mutate jobs or broaden branch scope.
import { Injectable } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const JOB_LIST_ROW_LIMIT = 50;
const JOB_STATUSES = [
  JobStatus.SCHEDULED,
  JobStatus.EN_ROUTE,
  JobStatus.IN_PROGRESS,
  JobStatus.COMPLETED,
  JobStatus.CANCELLED,
] as const;

const JOB_LIST_SUMMARY_SELECT = {
  id: true,
  customerId: true,
  serviceLocationId: true,
  technicianId: true,
  serviceType: true,
  scheduledStart: true,
  status: true,
  customer: { select: { fullName: true } },
  serviceLocation: { select: { label: true } },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
  technician: { select: { fullName: true } },
} satisfies Prisma.JobSelect;

@Injectable()
export class JobsListSummaryService {
  constructor(private readonly prisma: PrismaService) {}

  async getListSummary(branchId: string) {
    const [totalJobs, statusGroups, unassignedJobCount, jobs] = await Promise.all([
      this.prisma.job.count({ where: { branchId } }),
      this.prisma.job.groupBy({
        by: ['status'],
        where: { branchId },
        _count: { _all: true },
      }),
      this.prisma.job.count({ where: { branchId, technicianId: null } }),
      this.prisma.job.findMany({
        where: { branchId },
        orderBy: { scheduledStart: 'desc' },
        take: JOB_LIST_ROW_LIMIT,
        select: JOB_LIST_SUMMARY_SELECT,
      }),
    ]);

    const byStatus = Object.fromEntries(JOB_STATUSES.map((status) => [status, 0])) as Record<JobStatus, number>;

    for (const group of statusGroups) {
      byStatus[group.status] = group._count._all;
    }

    return { totalJobs, byStatus, unassignedJobCount, rowLimit: JOB_LIST_ROW_LIMIT, jobs };
  }
}
