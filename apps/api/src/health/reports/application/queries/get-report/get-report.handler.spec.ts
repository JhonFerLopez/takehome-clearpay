import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReportStatus, UserRole } from '@clearpay/db';
import { GetReportHandler } from './get-report.handler';
import { GetReportQuery } from './get-report.query';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

const makeReport = (
  status: ReportStatus,
  submitterId: string,
  decidedById: string | null = null,
): ExpenseReportEntity =>
  new ExpenseReportEntity('r1', 'Trip', status, submitterId, decidedById, null, null, null, new Date(), new Date(), [], []);

const makeRepo = (): jest.Mocked<IReportRepository> => ({
  create: jest.fn(),
  findById: jest.fn(),
  findByIdWithAudit: jest.fn(),
  list: jest.fn(),
  update: jest.fn(),
  submit: jest.fn(),
  decide: jest.fn(),
  markPaid: jest.fn(),
});

describe('GetReportHandler', () => {
  let handler: GetReportHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new GetReportHandler(repo);
  });

  it('throws NotFoundException when report does not exist', async () => {
    repo.findByIdWithAudit.mockResolvedValue(null);

    await expect(
      handler.execute(new GetReportQuery('r1', 'u1', UserRole.EMPLOYEE)),
    ).rejects.toThrow(NotFoundException);
  });

  it('allows the report owner (EMPLOYEE) to view their own report', async () => {
    repo.findByIdWithAudit.mockResolvedValue(makeReport(ReportStatus.DRAFT, 'emp-1'));

    const result = await handler.execute(new GetReportQuery('r1', 'emp-1', UserRole.EMPLOYEE));

    expect(result.submitterId).toBe('emp-1');
  });

  it('allows an APPROVER to view a SUBMITTED report', async () => {
    repo.findByIdWithAudit.mockResolvedValue(makeReport(ReportStatus.SUBMITTED, 'emp-1'));

    const result = await handler.execute(new GetReportQuery('r1', 'apr-1', UserRole.APPROVER));

    expect(result.status).toBe(ReportStatus.SUBMITTED);
  });

  it('allows an APPROVER to view a report they decided on', async () => {
    repo.findByIdWithAudit.mockResolvedValue(makeReport(ReportStatus.APPROVED, 'emp-1', 'apr-1'));

    const result = await handler.execute(new GetReportQuery('r1', 'apr-1', UserRole.APPROVER));

    expect(result.decidedById).toBe('apr-1');
  });

  it('throws ForbiddenException (403) when an EMPLOYEE tries to view another employee\'s report', async () => {
    repo.findByIdWithAudit.mockResolvedValue(makeReport(ReportStatus.DRAFT, 'emp-1'));

    await expect(
      handler.execute(new GetReportQuery('r1', 'emp-2', UserRole.EMPLOYEE)),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws ForbiddenException (403) when an APPROVER views a DRAFT they did not decide on', async () => {
    repo.findByIdWithAudit.mockResolvedValue(makeReport(ReportStatus.DRAFT, 'emp-1'));

    await expect(
      handler.execute(new GetReportQuery('r1', 'apr-1', UserRole.APPROVER)),
    ).rejects.toThrow(ForbiddenException);
  });
});
