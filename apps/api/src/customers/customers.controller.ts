import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsOptional, IsPhoneNumber, IsString, MinLength } from 'class-validator';
import { CustomersService } from './customers.service';

class CreateCustomerDto {
  @IsString()
  branchId!: string;

  @IsString()
  @MinLength(2)
  fullName!: string;

  @IsPhoneNumber('TH')
  phone!: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  findAll() {
    return this.customers.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.customers.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateCustomerDto) {
    return this.customers.create({
      branch: { connect: { id: dto.branchId } },
      fullName: dto.fullName,
      phone: dto.phone,
      notes: dto.notes ?? null,
    });
  }
}
