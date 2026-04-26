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

  findAll() {
    return this.jobsRead.findAll();
  }

  findOne(id: string) {
    return this.jobsRead.findOne(id);
  }

  getFormOptions() {
    return this.jobsRead.getFormOptions();
  }

  findByTechnician(technicianId: string) {
    return this.technicianJobs.findByTechnician(technicianId);
  }

  findTechnicianJobDetail(technicianId: string, jobId: string) {
    return this.technicianJobs.findTechnicianJobDetail(technicianId, jobId);
  }

  create(data: Prisma.JobCreateInput) {
    return this.jobsWrite.create(data);
  }

  updateStatus(id: string, status: JobStatus) {
    return this.jobsWrite.updateStatus(id, status);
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
