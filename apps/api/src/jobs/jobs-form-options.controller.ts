// RTE: Exposes bounded/dependent create-job form options through dispatcher guards.
// Boundary: HTTP validation and authorization only; query behavior stays in JobsFormOptionsService.
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { JobsFormOptionsService } from './jobs-form-options.service';

const JOB_FORM_OPTION_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

class CustomerSearchQueryDto {
  @IsOptional()
  @IsString()
  query?: string;
}

class CustomerRelationsQueryDto {
  @IsString()
  @MinLength(1)
  customerId!: string;
}

@Controller('jobs/form-options')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...JOB_FORM_OPTION_ROLES)
export class JobsFormOptionsController {
  constructor(private readonly formOptions: JobsFormOptionsService) {}

  @Get('bootstrap')
  getBootstrap(@Req() request: AuthenticatedRequest) {
    return this.formOptions.getBootstrap(request.user!.branchId);
  }

  @Get('customers')
  searchCustomers(@Req() request: AuthenticatedRequest, @Query() query: CustomerSearchQueryDto) {
    return this.formOptions.searchCustomers(request.user!.branchId, query.query);
  }

  @Get('customer-relations')
  getCustomerRelations(@Req() request: AuthenticatedRequest, @Query() query: CustomerRelationsQueryDto) {
    return this.formOptions.getCustomerRelations(request.user!.branchId, query.customerId);
  }
}
