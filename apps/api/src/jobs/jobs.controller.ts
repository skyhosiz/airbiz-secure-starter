import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { IsEnum, IsString, MinLength } from 'class-validator';

const JOB_STATUS = ['scheduled', 'en_route', 'in_progress', 'completed', 'cancelled'] as const;
type JobStatus = (typeof JOB_STATUS)[number];

class CreateJobDto {
  @IsString()
  customerId!: string;

  @IsString()
  technicianId!: string;

  @IsString()
  @MinLength(3)
  serviceType!: string;
}

class UpdateStatusDto {
  @IsEnum(JOB_STATUS)
  status!: JobStatus;
}

@Controller('jobs')
export class JobsController {
  private readonly jobs = [
    { id: 'job_001', customerId: 'cust_001', technicianId: 'tech_001', serviceType: 'cleaning', status: 'scheduled' },
  ];

  @Get()
  findAll() {
    return this.jobs;
  }

  @Post()
  create(@Body() dto: CreateJobDto) {
    return {
      id: 'job_new',
      ...dto,
      status: 'scheduled',
    };
  }

  @Patch(':id/status')
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto) {
    return {
      id,
      status: dto.status,
      audit: 'Remember to create audit log entry in real implementation',
    };
  }
}
