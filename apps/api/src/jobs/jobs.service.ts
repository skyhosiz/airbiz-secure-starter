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

  findByTechnician(technicianId: string) {
    return this.technicianJobs.findByTechnician(technicianId);
  }

  findTechnicianJobDetail(technicianId: string, jobId: string) {
    return this.technicianJobs.findTechnicianJobDetail(technicianId, jobId);
  }

  create(branchId: string, data: Omit<Prisma.JobCreateInput, 'branch'>) {
    return this.jobsWrite.create(branchId, data);
  }

  updateStatus(id: string, branchId: string, status: JobStatus) {
    return this.jobsWrite.updateStatus(id, branchId, status);
  }

  updateTechnicianNotes(technicianId: string, jobId: string, technicianNotes?: string) {
    return this.technicianJobs.updateTechnicianNotes(technicianId, jobId, technicianNotes);
  }

  updateTechnicianStatus(technicianId: string, jobId: string, status: JobStatus) {
    return this.technicianJobs.updateTechnicianStatus(technicianId, jobId, status);
  }

  uploadTechnicianPhoto(technicianId: string, jobId: string, photoType: string, photo?: UploadPhotoFile) {
    return this.jobPhotos.uploadTechnicianPhoto(technicianId, jobId, photoType, photo);
  }

  getTechnicianPhotoFile(technicianId: string, jobId: string, photoId: string) {
    return this.jobPhotos.getTechnicianPhotoFile(technicianId, jobId, photoId);
  }
}
