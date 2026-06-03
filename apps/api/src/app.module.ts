import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { HealthController } from './health/health.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { ResetRequiredAuditService } from './auth/reset-required-audit.service';
import { RolesGuard } from './auth/roles.guard';
import { SessionAuthGuard } from './auth/session-auth.guard';
import { MfaRecoveryCodesService } from './auth/mfa-recovery-codes.service';
import { TotpMfaService } from './auth/totp-mfa.service';
import { LineController } from './line/line.controller';
import { CustomersController } from './customers/customers.controller';
import { CustomersDetailSummaryController } from './customers/customers-detail-summary.controller';
import { CustomersListSummaryController } from './customers/customers-list-summary.controller';
import { CustomersOptionsController } from './customers/customers-options.controller';
import { JobsDashboardController } from './jobs/jobs-dashboard.controller';
import { JobsFormOptionsController } from './jobs/jobs-form-options.controller';
import { JobsListSummaryController } from './jobs/jobs-list-summary.controller';
import { JobsController } from './jobs/jobs.controller';
import { ReportsController } from './reports/reports.controller';
import { InvoicesController } from './invoices/invoices.controller';
import { InvoicesListSummaryController } from './invoices/invoices-list-summary.controller';
import { PublicInvoicesController } from './invoices/public-invoices.controller';
import { PaymentIntentLifecycleService } from './invoices/payment-intent-lifecycle.service';
import { PaymentLinkLifecycleService } from './invoices/payment-link-lifecycle.service';
import { PaymentReviewService } from './invoices/payment-review.service';
import { PaymentSlipStorageService } from './invoices/payment-slip-storage.service';
import { RemindersController } from './reminders/reminders.controller';
import { NotificationEventsController } from './notifications/notification-events.controller';
import { PrismaService } from './prisma/prisma.service';
import { CustomersListSummaryService } from './customers/customers-list-summary.service';
import { CustomersOptionsService } from './customers/customers-options.service';
import { CustomersService } from './customers/customers.service';
import { InvoicesService } from './invoices/invoices.service';
import { InvoicesListSummaryService } from './invoices/invoices-list-summary.service';
import { JobPhotosService } from './jobs/job-photos.service';
import { JobsDashboardSummaryService } from './jobs/jobs-dashboard-summary.service';
import { JobsFormOptionsService } from './jobs/jobs-form-options.service';
import { JobsListSummaryService } from './jobs/jobs-list-summary.service';
import { JobsReadService } from './jobs/jobs-read.service';
import { JobsService } from './jobs/jobs.service';
import { JobsWriteService } from './jobs/jobs-write.service';
import { ReportsService } from './reports/reports.service';
import { RemindersService } from './reminders/reminders.service';
import { NotificationEventsReadService } from './notifications/notification-events-read.service';
import { NotificationEventsService } from './notifications/notification-events.service';
import { TechnicianAccessService } from './jobs/technician-access.service';
import { TechnicianJobsService } from './jobs/technician-jobs.service';
import { CustomersDetailSummaryService } from './customers/customers-detail-summary.service';
import { TechnicianMutationAccessGuard, TechnicianReadAccessGuard } from './jobs/technician-ownership.guard';
import { validateRuntimeEnv } from './config/env.validation';
@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true, envFilePath: ['.env', '../../.env'], validate: validateRuntimeEnv })],
  controllers: [
    HealthController, AuthController, LineController,
    CustomersDetailSummaryController, CustomersListSummaryController, CustomersOptionsController, CustomersController,
    JobsDashboardController,
    JobsFormOptionsController,
    JobsListSummaryController,
    JobsController,
    ReportsController,
    InvoicesListSummaryController,
    InvoicesController,
    PublicInvoicesController,
    RemindersController,
    NotificationEventsController,
  ],
  providers: [
    PrismaService, AuthService, ResetRequiredAuditService, TotpMfaService, MfaRecoveryCodesService,
    SessionAuthGuard, RolesGuard,
    TechnicianReadAccessGuard,
    TechnicianMutationAccessGuard,
    CustomersDetailSummaryService,
    CustomersListSummaryService,
    CustomersOptionsService,
    CustomersService,
    InvoicesListSummaryService,
    InvoicesService,
    PaymentIntentLifecycleService,
    PaymentLinkLifecycleService,
    PaymentReviewService,
    PaymentSlipStorageService,
    JobsService,
    JobsDashboardSummaryService,
    JobsFormOptionsService,
    JobsListSummaryService,
    JobsReadService,
    JobsWriteService,
    ReportsService,
    RemindersService,
    NotificationEventsReadService,
    NotificationEventsService,
    TechnicianAccessService,
    TechnicianJobsService,
    JobPhotosService,
  ],
})
export class AppModule {}
