// RTE: Exposes branch-scoped invoice and manual payment verification endpoints.
// Boundary: HTTP validation and authorization only; payment integration/storage stays outside this API foundation.
import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsEnum, IsISO8601, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { PaymentMethod, UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { InvoicesService } from './invoices.service';

const INVOICE_ROLES = [UserRole.OWNER, UserRole.ADMIN, UserRole.ACCOUNTANT];
const PAYMENT_SLIP_METHODS = [PaymentMethod.PROMPTPAY, PaymentMethod.TRANSFER] as const;
type PaymentSlipMethodInput = (typeof PAYMENT_SLIP_METHODS)[number];

class CreateInvoiceDto {
  @IsString()
  @MinLength(1)
  jobId!: string;

  @IsNumber()
  @Min(0.01)
  subtotal!: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  taxAmount?: number;

  @IsOptional()
  @IsISO8601()
  dueAt?: string;
}

class SubmitPaymentSlipDto {
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsEnum(PAYMENT_SLIP_METHODS)
  method?: PaymentSlipMethodInput;

  @IsString()
  @MinLength(1)
  slipObjectKey!: string;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsISO8601()
  paidAt?: string;
}

class RejectPaymentDto {
  @IsString()
  @MinLength(1)
  rejectionReason!: string;
}

@Controller('invoices')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(...INVOICE_ROLES)
export class InvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateInvoiceDto) {
    return this.invoices.createInvoice(request.user!.branchId, {
      jobId: dto.jobId,
      subtotal: dto.subtotal,
      taxAmount: dto.taxAmount,
      dueAt: dto.dueAt,
    });
  }

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.invoices.listInvoices(request.user!.branchId);
  }

  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.invoices.getInvoice(request.user!.branchId, id);
  }

  @Post(':id/payment-slips')
  submitPaymentSlip(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() dto: SubmitPaymentSlipDto) {
    return this.invoices.submitPaymentSlip(request.user!.branchId, id, {
      amount: dto.amount,
      method: dto.method as PaymentMethod | undefined,
      slipObjectKey: dto.slipObjectKey,
      reference: dto.reference,
      paidAt: dto.paidAt,
    });
  }

  @Patch(':id/payments/:paymentId/verify')
  verifyPayment(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('paymentId') paymentId: string,
  ) {
    return this.invoices.verifyPayment(request.user!.branchId, id, paymentId, request.user!.id);
  }

  @Patch(':id/payments/:paymentId/reject')
  rejectPayment(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('paymentId') paymentId: string,
    @Body() dto: RejectPaymentDto,
  ) {
    return this.invoices.rejectPayment(request.user!.branchId, id, paymentId, {
      rejectionReason: dto.rejectionReason,
    });
  }
}
