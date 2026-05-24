// RTE: Exposes bounded customer detail summaries through existing customer staff guards.
// Boundary: HTTP authorization only; query shape stays in CustomersDetailSummaryService.
import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { CustomersDetailSummaryService } from './customers-detail-summary.service';

const CUSTOMER_DETAIL_SUMMARY_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER];

@Controller('customers/:id/detail-summary')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...CUSTOMER_DETAIL_SUMMARY_ROLES)
export class CustomersDetailSummaryController {
  constructor(private readonly detailSummary: CustomersDetailSummaryService) {}

  @Get()
  getDetailSummary(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.detailSummary.getDetailSummary(request.user!.branchId, id);
  }
}
