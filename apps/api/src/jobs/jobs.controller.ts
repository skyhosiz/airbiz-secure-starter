import { Body, Controller, Get, Param, Patch, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { IsEnum, IsISO8601, IsOptional, IsString, MinLength } from 'class-validator';
import { JobStatus, UserRole } from '@prisma/client';
import { createReadStream } from 'fs';
import type { Response } from 'express';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { JobsService } from './jobs.service';
import { TechnicianMutationAccessGuard, TechnicianReadAccessGuard } from './technician-ownership.guard';

const JOB_STATUS = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;
type JobStatusInput = (typeof JOB_STATUS)[number];
const JOB_PHOTO_TYPES = ['BEFORE', 'AFTER', 'ISSUE', 'OTHER'] as const;
type JobPhotoTypeInput = (typeof JOB_PHOTO_TYPES)[number];
const DISPATCHER_JOB_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

type UploadedPhoto = {
  buffer?: Buffer;
  mimetype?: string;
  size?: number;
};

class CreateJobDto {
  @IsOptional()
  @IsString()
  branchId?: string;

  @IsString()
  customerId!: string;

  @IsString()
  serviceLocationId!: string;

  @IsOptional()
  @IsString()
  airconUnitId?: string;

  @IsOptional()
  @IsString()
  technicianId!: string;

  @IsString()
  @MinLength(3)
  serviceType!: string;

  @IsISO8601()
  scheduledStart!: string;

  @IsOptional()
  @IsISO8601()
  scheduledEnd?: string;
}

class UpdateStatusDto {
  @IsEnum(JOB_STATUS)
  status!: JobStatusInput;
}

class UpdateTechnicianNotesDto {
  @IsOptional()
  @IsString()
  technicianNotes?: string;
}

class UpdateTechnicianStatusDto {
  @IsEnum(JOB_STATUS)
  status!: JobStatusInput;
}

class UploadTechnicianPhotoDto {
  @IsEnum(JOB_PHOTO_TYPES)
  photoType!: JobPhotoTypeInput;
}

@Controller('jobs')
export class JobsController {
  constructor(private readonly jobs: JobsService) {}

  @Get()
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...DISPATCHER_JOB_ROLES)
  findAll(@Req() request: AuthenticatedRequest) {
    return this.jobs.findAll(request.user!.branchId);
  }

  @Get('form-options')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...DISPATCHER_JOB_ROLES)
  getFormOptions(@Req() request: AuthenticatedRequest) {
    return this.jobs.getFormOptions(request.user!.branchId);
  }

  @Get('technician/:technicianId')
  @UseGuards(SessionAuthGuard, TechnicianReadAccessGuard)
  findByTechnician(@Req() request: AuthenticatedRequest, @Param('technicianId') technicianId: string) {
    return this.jobs.findByTechnician(technicianId, request.user!.branchId);
  }

  @Get('technician/:technicianId/:jobId')
  @UseGuards(SessionAuthGuard, TechnicianReadAccessGuard)
  findTechnicianJobDetail(
    @Req() request: AuthenticatedRequest,
    @Param('technicianId') technicianId: string,
    @Param('jobId') jobId: string,
  ) {
    return this.jobs.findTechnicianJobDetail(technicianId, jobId, request.user!.branchId);
  }

  @Get('technician/:technicianId/:jobId/photos/:photoId/file')
  @UseGuards(SessionAuthGuard, TechnicianReadAccessGuard)
  async getTechnicianPhotoFile(
    @Req() request: AuthenticatedRequest,
    @Param('technicianId') technicianId: string,
    @Param('jobId') jobId: string,
    @Param('photoId') photoId: string,
    @Res() response: Response,
  ) {
    const photoFile = await this.jobs.getTechnicianPhotoFile(technicianId, jobId, photoId, request.user!.branchId);

    response.setHeader('Content-Type', photoFile.contentType);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    return createReadStream(photoFile.filePath).pipe(response);
  }

  @Get(':id')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...DISPATCHER_JOB_ROLES)
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.jobs.findOne(id, request.user!.branchId);
  }

  @Post()
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...DISPATCHER_JOB_ROLES)
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateJobDto) {
    return this.jobs.create(request.user!.branchId, {
      customer: { connect: { id: dto.customerId } },
      serviceLocation: { connect: { id: dto.serviceLocationId } },
      airconUnit: dto.airconUnitId ? { connect: { id: dto.airconUnitId } } : undefined,
      technician: dto.technicianId ? { connect: { id: dto.technicianId } } : undefined,
      serviceType: dto.serviceType,
      scheduledStart: new Date(dto.scheduledStart),
      scheduledEnd: dto.scheduledEnd ? new Date(dto.scheduledEnd) : undefined,
      status: JobStatus.SCHEDULED,
    });
  }

  @Patch(':id/status')
  @UseGuards(SessionAuthGuard, RolesGuard)
  @Roles(...DISPATCHER_JOB_ROLES)
  updateStatus(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return this.jobs.updateStatus(id, request.user!.branchId, dto.status as JobStatus);
  }

  @Patch('technician/:technicianId/:jobId/notes')
  @UseGuards(SessionAuthGuard, TechnicianMutationAccessGuard)
  updateTechnicianNotes(
    @Req() request: AuthenticatedRequest,
    @Param('technicianId') technicianId: string,
    @Param('jobId') jobId: string,
    @Body() dto: UpdateTechnicianNotesDto,
  ) {
    return this.jobs.updateTechnicianNotes(technicianId, jobId, request.user!.branchId, dto.technicianNotes);
  }

  @Patch('technician/:technicianId/:jobId/status')
  @UseGuards(SessionAuthGuard, TechnicianMutationAccessGuard)
  updateTechnicianStatus(
    @Req() request: AuthenticatedRequest,
    @Param('technicianId') technicianId: string,
    @Param('jobId') jobId: string,
    @Body() dto: UpdateTechnicianStatusDto,
  ) {
    return this.jobs.updateTechnicianStatus(technicianId, jobId, request.user!.branchId, dto.status as JobStatus);
  }

  @Post('technician/:technicianId/:jobId/photos')
  @UseGuards(SessionAuthGuard, TechnicianMutationAccessGuard)
  @UseInterceptors(FileInterceptor('photo', { limits: { fileSize: 5 * 1024 * 1024 } }))
  uploadTechnicianPhoto(
    @Req() request: AuthenticatedRequest,
    @Param('technicianId') technicianId: string,
    @Param('jobId') jobId: string,
    @Body() dto: UploadTechnicianPhotoDto,
    @UploadedFile() photo?: UploadedPhoto,
  ) {
    return this.jobs.uploadTechnicianPhoto(technicianId, jobId, request.user!.branchId, dto.photoType, photo);
  }
}
