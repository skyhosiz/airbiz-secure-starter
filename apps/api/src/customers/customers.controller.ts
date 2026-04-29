import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { IsOptional, IsPhoneNumber, IsString, MinLength } from 'class-validator';
import { UserRole } from '@prisma/client';
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';
import { AuthenticatedRequest, SessionAuthGuard } from '../auth/session-auth.guard';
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

class CreateServiceLocationDto {
  @IsString()
  @MinLength(1)
  label!: string;

  @IsString()
  @MinLength(1)
  addressLine1!: string;

  @IsOptional()
  @IsString()
  addressLine2?: string;

  @IsString()
  @MinLength(1)
  district!: string;

  @IsString()
  @MinLength(1)
  province!: string;

  @IsString()
  @MinLength(1)
  postalCode!: string;

  @IsOptional()
  @IsString()
  latitude?: string;

  @IsOptional()
  @IsString()
  longitude?: string;
}

class CreateAirconUnitDto {
  @IsString()
  @MinLength(1)
  serviceLocationId!: string;

  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsString()
  serialNumber?: string;

  @IsOptional()
  @IsString()
  btu?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

class UpdateAirconUnitDto {
  @IsOptional()
  @IsString()
  brand?: string;

  @IsOptional()
  @IsString()
  model?: string;

  @IsOptional()
  @IsString()
  serialNumber?: string;

  @IsOptional()
  @IsString()
  btu?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}

@Controller('customers')
@UseGuards(SessionAuthGuard, RolesGuard)
@Roles(UserRole.OWNER, UserRole.ADMIN, UserRole.DISPATCHER)
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  findAll(@Req() request: AuthenticatedRequest) {
    return this.customers.findAll(request.user!.branchId);
  }

  @Get(':id')
  findOne(@Req() request: AuthenticatedRequest, @Param('id') id: string) {
    return this.customers.findOne(request.user!.branchId, id);
  }

  @Post()
  create(@Req() request: AuthenticatedRequest, @Body() dto: CreateCustomerDto) {
    return this.customers.create(request.user!.branchId, {
      fullName: dto.fullName,
      phone: dto.phone,
      notes: dto.notes ?? null,
    });
  }

  @Post(':id/service-locations')
  createServiceLocation(
    @Req() request: AuthenticatedRequest,
    @Param('id') customerId: string,
    @Body() dto: CreateServiceLocationDto,
  ) {
    return this.customers.createServiceLocation(request.user!.branchId, customerId, {
      label: dto.label,
      addressLine1: dto.addressLine1,
      addressLine2: dto.addressLine2,
      district: dto.district,
      province: dto.province,
      postalCode: dto.postalCode,
      latitude: dto.latitude,
      longitude: dto.longitude,
    });
  }

  @Post(':id/aircon-units')
  createAirconUnit(@Req() request: AuthenticatedRequest, @Param('id') customerId: string, @Body() dto: CreateAirconUnitDto) {
    return this.customers.createAirconUnit(request.user!.branchId, customerId, {
      serviceLocationId: dto.serviceLocationId,
      brand: dto.brand,
      model: dto.model,
      serialNumber: dto.serialNumber,
      btu: dto.btu,
      notes: dto.notes,
    });
  }

  @Patch(':customerId/aircon-units/:unitId')
  updateAirconUnit(
    @Req() request: AuthenticatedRequest,
    @Param('customerId') customerId: string,
    @Param('unitId') unitId: string,
    @Body() dto: UpdateAirconUnitDto,
  ) {
    return this.customers.updateAirconUnit(request.user!.branchId, customerId, unitId, {
      brand: dto.brand,
      model: dto.model,
      serialNumber: dto.serialNumber,
      btu: dto.btu,
      notes: dto.notes,
    });
  }
}
