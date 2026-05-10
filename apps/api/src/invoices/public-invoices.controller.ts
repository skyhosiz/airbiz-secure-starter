// RTE: Exposes customer-safe public invoice payment actions by bearer token.
// Boundary: public token endpoints only; does not verify payments or expose staff invoice data.
import { Body, Controller, Get, Param, Post, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Type } from 'class-transformer';
import { IsEnum, IsISO8601, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { PaymentMethod } from '@prisma/client';
import { INVOICE_SLIP_SIZE_LIMIT_BYTES, UploadInvoiceSlipFile } from './invoice-slip.rules';
import { InvoicesService } from './invoices.service';

const PUBLIC_PAYMENT_SLIP_METHODS = [PaymentMethod.PROMPTPAY, PaymentMethod.TRANSFER] as const;
type PublicPaymentSlipMethodInput = (typeof PUBLIC_PAYMENT_SLIP_METHODS)[number];

class PublicUploadPaymentSlipDto {
  @Type(() => Number)
  @IsNumber()
  @Min(0.01)
  amount!: number;

  @IsOptional()
  @IsEnum(PUBLIC_PAYMENT_SLIP_METHODS)
  method?: PublicPaymentSlipMethodInput;

  @IsOptional()
  @IsString()
  reference?: string;

  @IsOptional()
  @IsISO8601()
  paidAt?: string;
}

@Controller('public/invoices')
export class PublicInvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get(':token')
  findByToken(@Param('token') token: string) {
    return this.invoices.getPublicInvoiceByToken(token);
  }

  @Post(':token/payment-slips/upload')
  @UseInterceptors(FileInterceptor('slip', { limits: { fileSize: INVOICE_SLIP_SIZE_LIMIT_BYTES } }))
  uploadPaymentSlip(
    @Param('token') token: string,
    @Body() dto: PublicUploadPaymentSlipDto,
    @UploadedFile() slip?: UploadInvoiceSlipFile,
  ) {
    return this.invoices.uploadPublicPaymentSlipByToken(token, {
      amount: dto.amount,
      method: dto.method as PaymentMethod | undefined,
      reference: dto.reference,
      paidAt: dto.paidAt,
      slip,
    });
  }
}
