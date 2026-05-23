// RTE: Exposes bounded customer list summary data through existing customer staff guards.
// Boundary: HTTP authorization only; query shape stays in CustomersListSummaryService.
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { CustomersListSummaryService } from './customers-list-summary.service';

const CUSTOMER_LIST_SUMMARY_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

@Controller('customers/list-summary')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...CUSTOMER_LIST_SUMMARY_ROLES)
export class CustomersListSummaryController {
  constructor(private readonly listSummary: CustomersListSummaryService) {}

  @Get()
  getListSummary(@Req() request: AuthenticatedRequest) {
    return this.listSummary.getListSummary(request.user!.branchId);
  }
}
