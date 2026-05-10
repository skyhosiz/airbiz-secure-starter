// RTE: Exposes customer-safe public invoice payment data by bearer token.
// Boundary: read-only public payment link endpoint; does not upload slips, verify payments, or expose staff invoice data.
import { Controller, Get, Param } from '@nestjs/common';
import { InvoicesService } from './invoices.service';

@Controller('public/invoices')
export class PublicInvoicesController {
  constructor(private readonly invoices: InvoicesService) {}

  @Get(':token')
  findByToken(@Param('token') token: string) {
    return this.invoices.getPublicInvoiceByToken(token);
  }
}
