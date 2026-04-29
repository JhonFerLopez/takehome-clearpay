import { CommandHandler, ICommandHandler } from '@nestjs/cqrs';
import { ForbiddenException, Inject } from '@nestjs/common';
import { UserRole } from '@clearpay/db';
import { CreateReportCommand } from './create-report.command';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@CommandHandler(CreateReportCommand)
export class CreateReportHandler implements ICommandHandler<CreateReportCommand, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(command: CreateReportCommand): Promise<ExpenseReportEntity> {
    if (command.actorRole !== UserRole.EMPLOYEE) {
      throw new ForbiddenException('Only employees can create expense reports');
    }

    return this.reportRepo.create({
      submitterId: command.actorId,
      title: command.title,
      lineItems: command.lineItems,
    });
  }
}
