// RTE: Exposes branch-scoped invoice and manual payment verification endpoints.
// Boundary: HTTP validation and authorization only; payment automation/storage policy stays in service code.
import { Body, Controller, Get, Param, Patch, Post, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Type } from 'class-transformer';
import { IsEnum, IsISO8601, IsNumber, IsOptional, IsString, Min, MinLength } from 'class-validator';
import { PaymentMethod, UserRole } from '@prisma/client';
import { createReadStream } from 'fs';
import type { Response } from 'express';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
import { INVOICE_SLIP_SIZE_LIMIT_BYTES, UploadInvoiceSlipFile } from './invoice-slip.rules';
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

class UploadPaymentSlipDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsEnum(PAYMENT_SLIP_METHODS)
  method?: PaymentSlipMethodInput;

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

  @Post(':id/public-payment-link')
  generatePublicPaymentLink(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.invoices.generatePublicPaymentLink(request.user!.branchId, id, request.user!.id);
  }

  @Get(':id/public-payment-link')
  getPublicPaymentLinkMetadata(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.invoices.getPublicPaymentLinkMetadata(request.user!.branchId, id);
  }

  @Patch(':id/public-payment-link/revoke')
  revokePublicPaymentLink(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.invoices.revokePublicPaymentLink(request.user!.branchId, id, request.user!.id);
  }

  @Post(':id/payment-slips')
  submitPaymentSlip(@Req() request: AuthenticatedRequest, @Param('id') id: string, @Body() dto: SubmitPaymentSlipDto) {
    return this.invoices.submitPaymentSlip(
      request.user!.branchId,
      id,
      {
        amount: dto.amount,
        method: dto.method as PaymentMethod | undefined,
        slipObjectKey: dto.slipObjectKey,
        reference: dto.reference,
        paidAt: dto.paidAt,
      },
      request.user!.id,
    );
  }

  @Post(':id/payment-slips/upload')
  @UseInterceptors(FileInterceptor('slip', { limits: { fileSize: INVOICE_SLIP_SIZE_LIMIT_BYTES } }))
  uploadPaymentSlip(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: UploadPaymentSlipDto,
    @UploadedFile() slip?: UploadInvoiceSlipFile,
  ) {
    return this.invoices.uploadPaymentSlip(
      request.user!.branchId,
      id,
      {
        amount: dto.amount,
        method: dto.method as PaymentMethod | undefined,
        reference: dto.reference,
        paidAt: dto.paidAt,
        slip,
      },
      request.user!.id,
    );
  }

  @Get(':id/payments/:paymentId/slip-file')
  async getPaymentSlipFile(
    @Req() request: AuthenticatedRequest,
    @Param('id') id: string,
    @Param('paymentId') paymentId: string,
    @Res() response: Response,
  ) {
    const slipFile = await this.invoices.getPaymentSlipFile(request.user!.branchId, id, paymentId);

    response.setHeader('Content-Type', slipFile.contentType);
    response.setHeader('Cache-Control', 'no-store');
    response.setHeader('X-Content-Type-Options', 'nosniff');
    return createReadStream(slipFile.filePath).pipe(response);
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
    return this.invoices.rejectPayment(
      request.user!.branchId,
      id,
      paymentId,
      {
        rejectionReason: dto.rejectionReason,
      },
      request.user!.id,
    );
  }
}
