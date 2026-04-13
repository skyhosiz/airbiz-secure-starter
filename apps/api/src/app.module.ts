import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { AuthController } from './auth/auth.controller';
import { LineController } from './line/line.controller';
import { CustomersController } from './customers/customers.controller';
import { JobsController } from './jobs/jobs.controller';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true })],
  controllers: [HealthController, AuthController, LineController, CustomersController, JobsController],
})
export class AppModule {}
