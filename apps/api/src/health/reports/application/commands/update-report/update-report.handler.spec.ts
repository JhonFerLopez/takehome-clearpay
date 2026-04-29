import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { ReportStatus } from '@clearpay/db';
import { UpdateReportHandler } from './update-report.handler';
import { UpdateReportCommand } from './update-report.command';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

const makeReport = (status = ReportStatus.DRAFT, submitterId = 'owner-1'): ExpenseReportEntity =>
  new ExpenseReportEntity('r1', 'Old Title', status, submitterId, null, null, null, null, new Date(), new Date(), [], []);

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

describe('UpdateReportHandler', () => {
  let handler: UpdateReportHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new UpdateReportHandler(repo);
  });

  it('updates a draft report when called by the owner', async () => {
    const updated = makeReport();
    repo.findById.mockResolvedValue(makeReport());
    repo.update.mockResolvedValue(updated);

    const result = await handler.execute(
      new UpdateReportCommand('r1', 'owner-1', 'New Title', undefined),
    );

    expect(result).toBe(updated);
    expect(repo.update).toHaveBeenCalledWith('r1', 'owner-1', { title: 'New Title', lineItems: undefined });
  });

  it('throws NotFoundException when the report does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(
      handler.execute(new UpdateReportCommand('r1', 'owner-1', 'New Title', undefined)),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ConflictException (409) when report is not DRAFT', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.SUBMITTED));

    await expect(
      handler.execute(new UpdateReportCommand('r1', 'owner-1', 'New Title', undefined)),
    ).rejects.toThrow(ConflictException);
  });

  it('throws ForbiddenException (403) when actor is not the owner', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.DRAFT, 'owner-1'));

    await expect(
      handler.execute(new UpdateReportCommand('r1', 'other-user', 'New Title', undefined)),
    ).rejects.toThrow(ForbiddenException);

    expect(repo.update).not.toHaveBeenCalled();
  });
});
