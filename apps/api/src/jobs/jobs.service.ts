import { Injectable } from '@nestjs/common';
import { JobStatus, Prisma } from '@prisma/client';
import { JobPhotosService } from './job-photos.service';
import { UploadPhotoFile } from './job-photo.rules';
import { JobsReadService } from './jobs-read.service';
import { JobsWriteService } from './jobs-write.service';
import { TechnicianJobsService } from './technician-jobs.service';

@Injectable()
export class JobsService {
  constructor(
    private readonly jobsRead: JobsReadService,
    private readonly jobsWrite: JobsWriteService,
    private readonly technicianJobs: TechnicianJobsService,
    private readonly jobPhotos: JobPhotosService,
  ) {}

  findAll(branchId: string) {
    return this.jobsRead.findAll(branchId);
  }

  findOne(id: string, branchId: string) {
    return this.jobsRead.findOne(id, branchId);
  }

  getFormOptions(branchId: string) {
    return this.jobsRead.getFormOptions(branchId);
  }

  findByTechnician(technicianId: string, branchId: string) {
    return this.technicianJobs.findByTechnician(technicianId, branchId);
  }

  findTechnicianJobDetail(technicianId: string, jobId: string, branchId: string) {
    return this.technicianJobs.findTechnicianJobDetail(technicianId, jobId, branchId);
  }

  create(branchId: string, data: Omit<Prisma.JobCreateInput, 'branch'>) {
    return this.jobsWrite.create(branchId, data);
  }

  updateStatus(id: string, branchId: string, status: JobStatus) {
    return this.jobsWrite.updateStatus(id, branchId, status);
  }

  updateTechnicianNotes(technicianId: string, jobId: string, branchId: string, technicianNotes?: string) {
    return this.technicianJobs.updateTechnicianNotes(technicianId, jobId, branchId, technicianNotes);
  }

  updateTechnicianStatus(technicianId: string, jobId: string, branchId: string, status: JobStatus) {
    return this.technicianJobs.updateTechnicianStatus(technicianId, jobId, branchId, status);
  }

  uploadTechnicianPhoto(technicianId: string, jobId: string, branchId: string, photoType: string, photo?: UploadPhotoFile) {
    return this.jobPhotos.uploadTechnicianPhoto(technicianId, jobId, branchId, photoType, photo);
  }

  getTechnicianPhotoFile(technicianId: string, jobId: string, photoId: string, branchId: string) {
    return this.jobPhotos.getTechnicianPhotoFile(technicianId, jobId, photoId, branchId);
  }
}
