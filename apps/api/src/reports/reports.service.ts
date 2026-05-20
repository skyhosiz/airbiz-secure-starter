// RTE: Builds read-only operational reports from branch-scoped service job data.
// Boundary: report queries only; must not mutate jobs, expose revenue, or accept client-selected branch scope.
import { BadRequestException, Injectable } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const JOB_STATUSES = [
  JobStatus.SCHEDULED,
  JobStatus.EN_ROUTE,
  JobStatus.IN_PROGRESS,
  JobStatus.COMPLETED,
  JobStatus.CANCELLED,
] as const;
const SERVICE_JOB_DRILLDOWN_LIMIT = 50;

type ServiceJobsSummaryInput = {
  branchId: string;
  from?: string;
  to?: string;
  status?: JobStatus;
};

const SERVICE_JOB_DRILLDOWN_SELECT = {
  id: true,
  scheduledStart: true,
  scheduledEnd: true,
  status: true,
  serviceType: true,
  customer: {
    select: { fullName: true },
  },
  technician: {
    select: { fullName: true },
  },
  serviceLocation: {
    select: { label: true },
  },
  airconUnit: {
    select: {
      brand: true,
      model: true,
      serialNumber: true,
      btu: true,
    },
  },
} satisfies Prisma.JobSelect;

function parseDateOnly(value: string, fieldName: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    throw new BadRequestException(`${fieldName} must be YYYY-MM-DD`);
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
    throw new BadRequestException(`${fieldName} must be a valid date`);
  }

  return date;
}

function addUtcDays(date: Date, days: number) {
  const next = new Date(date);
  next.setUTCDate(next.getUTCDate() + days);
  return next;
}

function formatDateOnly(date: Date) {
  return date.toISOString().slice(0, 10);
}

function getDefaultRange() {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
  const to = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0));

  return { from, to };
}

function buildServiceJobReportWhere(input: ServiceJobsSummaryInput) {
  const defaultRange = getDefaultRange();
  const fromStart = input.from ? parseDateOnly(input.from, 'from') : defaultRange.from;
  const toDate = input.to ? parseDateOnly(input.to, 'to') : defaultRange.to;
  const toNextDay = addUtcDays(toDate, 1);

  if (fromStart >= toNextDay) {
    throw new BadRequestException('from must be on or before to');
  }

  const scheduledStartFilter = {
    gte: fromStart,
    lt: toNextDay,
  };

  const where: Prisma.JobWhereInput = {
    branchId: input.branchId,
    scheduledStart: scheduledStartFilter,
  };

  if (input.status) {
    where.status = input.status;
  }

  return {
    fromStart,
    toDate,
    toNextDay,
    scheduledStartFilter,
    where,
  };
}

@Injectable()
export class ReportsService {
  constructor(private readonly prisma: PrismaService) {}

  async getServiceJobsSummary(input: ServiceJobsSummaryInput) {
    const { fromStart, toDate, toNextDay, where } = buildServiceJobReportWhere(input);

    const now = new Date();
    const upcomingStart = fromStart > now ? fromStart : now;
    const upcomingWhere: Prisma.JobWhereInput = {
      ...where,
      scheduledStart: { gte: upcomingStart, lt: toNextDay },
    };

    if (!input.status) {
      upcomingWhere.status = { in: [JobStatus.SCHEDULED, JobStatus.EN_ROUTE, JobStatus.IN_PROGRESS] };
    }

    const [totalJobs, statusGroups, assignedJobs, unassignedJobs, upcomingJobs] = await Promise.all([
      this.prisma.job.count({ where }),
      this.prisma.job.groupBy({
        by: ['status'],
        where,
        _count: { _all: true },
      }),
      this.prisma.job.count({
        where: {
          ...where,
          technicianId: { not: null },
        },
      }),
      this.prisma.job.count({
        where: {
          ...where,
          technicianId: null,
        },
      }),
      this.prisma.job.count({ where: upcomingWhere }),
    ]);

    const byStatus = Object.fromEntries(JOB_STATUSES.map((status) => [status, 0])) as Record<JobStatus, number>;

    for (const group of statusGroups) {
      byStatus[group.status] = group._count._all;
    }

    return {
      range: {
        from: formatDateOnly(fromStart),
        to: formatDateOnly(toDate),
      },
      totalJobs,
      byStatus,
      assignedJobs,
      unassignedJobs,
      completedJobs: byStatus.COMPLETED,
      cancelledJobs: byStatus.CANCELLED,
      upcomingJobs,
    };
  }

  getServiceJobsSummaryJobs(input: ServiceJobsSummaryInput) {
    const { where } = buildServiceJobReportWhere(input);

    return this.prisma.job.findMany({
      where,
      orderBy: { scheduledStart: 'asc' },
      take: SERVICE_JOB_DRILLDOWN_LIMIT,
      select: SERVICE_JOB_DRILLDOWN_SELECT,
    });
  }
}
