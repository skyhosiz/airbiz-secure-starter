import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { IsOptional, IsPhoneNumber, IsString, MinLength } from 'class-validator';

class CreateCustomerDto {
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
  private readonly mock = [
    { id: 'cust_001', fullName: 'สมชาย ใจดี', phoneMasked: '08x-xxx-1234' },
    { id: 'cust_002', fullName: 'สมหญิง ใจเย็น', phoneMasked: '09x-xxx-5678' },
  ];

  @Get()
  findAll() {
    return this.mock;
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.mock.find((item) => item.id === id) ?? null;
  }

  @Post()
  create(@Body() dto: CreateCustomerDto) {
    return {
      id: 'cust_new',
      fullName: dto.fullName,
      phoneMasked: dto.phone.replace(/(\d{3})\d+(\d{2})$/, '$1***$2'),
      notes: dto.notes ?? null,
    };
  }
}
