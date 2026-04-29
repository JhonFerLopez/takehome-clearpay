import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, ForbiddenException, Inject, NotFoundException } from '@nestjs/common';
import { ReportStatus, UserRole } from '@clearpay/db';
import { MarkPaidCommand } from './mark-paid.command';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@CommandHandler(MarkPaidCommand)
export class MarkPaidHandler implements ICommandHandler<MarkPaidCommand, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(command: MarkPaidCommand): Promise<ExpenseReportEntity> {
    if (command.actorRole !== UserRole.APPROVER) {
      throw new ForbiddenException('Only approvers can mark reports as paid');
    }

    const report = await this.reportRepo.findById(command.reportId);
    if (!report) throw new NotFoundException('Report not found');

    if (report.status !== ReportStatus.APPROVED) {
      throw new ConflictException('Only approved reports can be marked as paid');
    }

    return this.reportRepo.markPaid(command.reportId, command.actorId);
  }
}
