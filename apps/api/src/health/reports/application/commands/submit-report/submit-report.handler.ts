import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, ForbiddenException, Inject, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ReportStatus } from '@clearpay/db';
import { SubmitReportCommand } from './submit-report.command';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@CommandHandler(SubmitReportCommand)
export class SubmitReportHandler implements ICommandHandler<SubmitReportCommand, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(command: SubmitReportCommand): Promise<ExpenseReportEntity> {
    console.log("aqui debe estar el reporte ", command.reportId);
    const report = await this.reportRepo.findById(command.reportId);
    console.log("aqui debe estar el reporte ", report);

    if (!report) throw new NotFoundException('Report not found');

    if (report.submitterId !== command.actorId) {
      throw new ForbiddenException('Only the report owner can submit it');
    }

    if (report.status !== ReportStatus.DRAFT) {
      throw new ConflictException('Only draft reports can be submitted');
    }

    if (report.lineItems.length === 0) {
      throw new UnprocessableEntityException('Report must have at least one line item before submission');
    }

    return this.reportRepo.submit(command.reportId, command.actorId);
  }
}
