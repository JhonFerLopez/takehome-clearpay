import { IQueryHandler, QueryHandler } from '@nestjs/cqrs';
import { ForbiddenException, Inject, NotFoundException } from '@nestjs/common';
import { ReportStatus, UserRole } from '@clearpay/db';
import { GetReportQuery } from './get-report.query';
import { IReportRepository, REPORT_REPOSITORY } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

@QueryHandler(GetReportQuery)
export class GetReportHandler implements IQueryHandler<GetReportQuery, ExpenseReportEntity> {
  constructor(
    @Inject(REPORT_REPOSITORY) private readonly reportRepo: IReportRepository,
  ) {}

  async execute(query: GetReportQuery): Promise<ExpenseReportEntity> {
    const report = await this.reportRepo.findByIdWithAudit(query.reportId);
    if (!report) throw new NotFoundException('Report not found');

    const isOwner = report.submitterId === query.actorId;
    const isDecider = report.decidedById === query.actorId;
    const isApproverViewingSubmitted =
      query.actorRole === UserRole.APPROVER && report.status === ReportStatus.SUBMITTED;

    if (!isOwner && !isDecider && !isApproverViewingSubmitted) {
      throw new ForbiddenException('You do not have access to this report');
    }

    return report;
  }
}
