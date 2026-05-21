// RTE: Owns technician identity and assigned-job access checks for technician job flows.
// Boundary: authorization-style lookup helpers only; does not update jobs or handle photo files.
import { Injectable, NotFoundException } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class TechnicianAccessService {
  constructor(private readonly prisma: PrismaService) {}

  async ensureTechnician(technicianId: string, branchId: string) {
    const technician = await this.prisma.user.findFirst({
      where: { id: technicianId, branchId },
      select: { id: true, role: true },
    });

    if (!technician || technician.role !== UserRole.TECHNICIAN) {
      throw new NotFoundException('technician id does not exist');
    }
  }

  async findAssignedJobOrThrow(technicianId: string, jobId: string, branchId: string) {
    const job = await this.prisma.job.findFirst({
      where: { id: jobId, technicianId, branchId },
      select: { id: true },
    });

    if (!job) {
      throw new NotFoundException('job id does not exist for technician');
    }

    return job;
  }
}
