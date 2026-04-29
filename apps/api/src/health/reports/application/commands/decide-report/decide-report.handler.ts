import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ConflictException, ForbiddenException, Inject, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ReportStatus, UserRole } from '@clearpay/db';
import { DecideReportCommand } from './decide-report.command';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@CommandHandler(DecideReportCommand)
export class DecideReportHandler implements ICommandHandler<DecideReportCommand, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(command: DecideReportCommand): Promise<ExpenseReportEntity> {
    if (command.actorRole !== UserRole.APPROVER) {
      throw new ForbiddenException('Only approvers can make decisions on reports');
    }

    const report = await this.reportRepo.findById(command.reportId);
    if (!report) throw new NotFoundException('Report not found');

    if (report.status !== ReportStatus.SUBMITTED) {
      throw new ConflictException('Only submitted reports can be decided');
    }

    if (report.submitterId === command.actorId) {
      throw new ForbiddenException('Approvers cannot decide on their own reports');
    }

    if (command.decision === 'REJECT' && !command.note) {
      throw new UnprocessableEntityException('A note is required when rejecting a report');
    }

    return this.reportRepo.decide(command.reportId, {
      actorId: command.actorId,
      decision: command.decision,
      ...(command.note !== undefined ? { note: command.note } : {}),
    });
  }
}
