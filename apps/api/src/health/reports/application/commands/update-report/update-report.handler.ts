import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, ForbiddenException, Inject, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@clearpay/db';
import { UpdateReportCommand } from './update-report.command';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@CommandHandler(UpdateReportCommand)
export class UpdateReportHandler implements ICommandHandler<UpdateReportCommand, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(command: UpdateReportCommand): Promise<ExpenseReportEntity> {
    const report = await this.reportRepo.findById(command.reportId);
    if (!report) throw new NotFoundException('Report not found');

    if (report.status !== ReportStatus.DRAFT) {
      throw new ConflictException('Only draft reports can be edited');
    }

    if (report.submitterId !== command.actorId) {
      throw new ForbiddenException('Only the report owner can edit it');
    }

    return this.reportRepo.update(command.reportId, command.actorId, {
      ...(command.title !== undefined ? { title: command.title } : {}),
      ...(command.lineItems !== undefined ? { lineItems: command.lineItems } : {}),
    });
  }
}
