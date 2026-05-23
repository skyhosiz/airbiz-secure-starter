// RTE: Exposes bounded invoice list summary data through existing invoice staff guards.
// Boundary: HTTP authorization only; query shape stays in InvoicesListSummaryService.
import { Controller, Get, Req, UseGuards } from '@nestjs/common';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { InvoicesListSummaryService } from './invoices-list-summary.service';

const INVOICE_LIST_SUMMARY_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.ACCOUNTANT];

@Controller('invoices/list-summary')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...INVOICE_LIST_SUMMARY_ROLES)
export class InvoicesListSummaryController {
  constructor(private readonly listSummary: InvoicesListSummaryService) {}

  @Get()
  getListSummary(@Req() request: AuthenticatedRequest) {
    return this.listSummary.getListSummary(request.user!.branchId);
  }
}
