import { ForbiddenException } from '@nestjs/common';
import { UserRole, ReportStatus } from '@clearpay/db';
import Decimal from 'decimal.js';
import { CreateReportHandler } from './create-report.handler';
import { CreateReportCommand } from './create-report.command';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

const makeReport = (): ExpenseReportEntity =>
  new ExpenseReportEntity('r1', 'Trip', ReportStatus.DRAFT, 'u1', null, null, null, null, new Date(), new Date(), [], []);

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

describe('CreateReportHandler', () => {
  let handler: CreateReportHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new CreateReportHandler(repo);
  });

  it('creates a draft report for an EMPLOYEE', async () => {
    const report = makeReport();
    repo.create.mockResolvedValue(report);

    const result = await handler.execute(
      new CreateReportCommand('u1', UserRole.EMPLOYEE, 'Trip', []),
    );

    expect(result).toBe(report);
    expect(repo.create).toHaveBeenCalledWith({
      submitterId: 'u1',
      title: 'Trip',
      lineItems: [],
    });
  });

  it('throws ForbiddenException (403) when an APPROVER tries to create a report', async () => {
    await expect(
      handler.execute(new CreateReportCommand('u1', UserRole.APPROVER, 'Trip', [])),
    ).rejects.toThrow(ForbiddenException);

    expect(repo.create).not.toHaveBeenCalled();
  });
});
