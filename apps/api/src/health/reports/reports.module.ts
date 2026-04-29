import { Module } from '@nestjs/common';
import { CqrsModule } from '@nestjs/cqrs';
import { ReportsController } from './infrastructure/http/reports.controller';
import { CreateReportHandler } from './application/commands/create-report/create-report.handler';
import { UpdateReportHandler } from './application/commands/update-report/update-report.handler';
import { SubmitReportHandler } from './application/commands/submit-report/submit-report.handler';
import { DecideReportHandler } from './application/commands/decide-report/decide-report.handler';
import { MarkPaidHandler } from './application/commands/mark-paid/mark-paid.handler';
import { ListReportsHandler } from './application/queries/list-reports/list-reports.handler';
import { GetReportHandler } from './application/queries/get-report/get-report.handler';
import { PrismaReportRepository } from './infrastructure/prisma-report.repository';
import { REPORT_REPOSITORY } from './domain/interfaces/report.repository.interface';

@Module({
  imports: [CqrsModule],
  controllers: [ReportsController],
  providers: [
    CreateReportHandler,
    UpdateReportHandler,
    SubmitReportHandler,
    DecideReportHandler,
    MarkPaidHandler,
    ListReportsHandler,
    GetReportHandler,
    { provide: REPORT_REPOSITORY, useClass: PrismaReportRepository },
  ],
})
export class ReportsModule {}
