// RTE: Exposes bounded customer search options through existing customer staff guards.
// Boundary: HTTP validation and authorization only; option shape stays in service.
import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { IsOptional, IsString } from 'class-validator';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { CustomersOptionsService } from './customers-options.service';

const CUSTOMER_OPTION_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

class CustomerOptionQueryDto {
  @IsOptional()
  @IsString()
  query?: string;
}

@Controller('customers/options')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...CUSTOMER_OPTION_ROLES)
export class CustomersOptionsController {
  constructor(private readonly options: CustomersOptionsService) {}

  @Get()
  searchCustomers(@Req() request: AuthenticatedRequest, @Query() query: CustomerOptionQueryDto) {
    return this.options.searchCustomers(request.user!.branchId, query.query);
  }
}
