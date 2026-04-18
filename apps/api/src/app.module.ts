import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { AuthController } from './auth/auth.controller';
import { LineController } from './line/line.controller';
import { CustomersController } from './customers/customers.controller';
import { JobsController } from './jobs/jobs.controller';
import { PrismaService } from './prisma/prisma.service';
import { CustomersService } from './customers/customers.service';
import { JobsService } from './jobs/jobs.service';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'] })],
  controllers: [HealthController, AuthController, LineController, CustomersController, JobsController],
  providers: [PrismaService, CustomersService, JobsService],
})
export class AppModule {}
