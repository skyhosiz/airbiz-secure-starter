import { Injectable } from '@nestjs/common';
import { Prisma, JobStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class JobsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.job.findMany({ orderBy: { scheduledStart: 'desc' } });
  }

  create(data: Prisma.JobCreateInput) {
    return this.prisma.job.create({ data });
  }

  updateStatus(id: string, status: JobStatus) {
    return this.prisma.job.update({
      where: { id },
      data: { status },
    });
  }
}
