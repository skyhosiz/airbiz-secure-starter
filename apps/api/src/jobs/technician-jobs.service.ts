// RTE: Handles technician-facing job list, detail, notes, and status workflows.
// Boundary: technician job queries and job updates only; photo file handling stays in JobPhotosService.
import { Injectable, NotFoundException } from '@nestjs/common';
import { JobStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { TECHNICIAN_JOB_DETAIL_SELECT, TECHNICIAN_JOB_LIST_SELECT } from './job-query-shapes';
import { TechnicianAccessService } from './technician-access.service';

@Injectable()
export class TechnicianJobsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly technicianAccess: TechnicianAccessService,
  ) {}

  async findByTechnician(technicianId: string, branchId: string) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);

    return this.prisma.job.findMany({
      where: { technicianId, branchId },
      orderBy: { scheduledStart: 'asc' },
      select: TECHNICIAN_JOB_LIST_SELECT,
    });
  }

  async findTechnicianJobDetail(technicianId: string, jobId: string, branchId: string) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);

    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId, branchId },
      select: TECHNICIAN_JOB_DETAIL_SELECT,
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    return job;
  }

  async updateTechnicianNotes(technicianId: string, jobId: string, branchId: string, technicianNotes?: string) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);
    const job = await this.technicianAccess.findAssignedJobOrThrow(technicianId, jobId, branchId);
    const normalizedNotes = technicianNotes?.trim() || null;

    return this.prisma.job.update({
      where: { id: job.id },
      data: { technicianNotes: normalizedNotes },
      select: {
        id: true,
        technicianNotes: true,
      },
    });
  }

  async updateTechnicianStatus(technicianId: string, jobId: string, branchId: string, status: JobStatus) {
    await this.technicianAccess.ensureTechnician(technicianId, branchId);
    const job = await this.technicianAccess.findAssignedJobOrThrow(technicianId, jobId, branchId);

    return this.prisma.job.update({
      where: { id: job.id },
      data: { status },
      select: {
        id: true,
        status: true,
      },
    });
  }
}
