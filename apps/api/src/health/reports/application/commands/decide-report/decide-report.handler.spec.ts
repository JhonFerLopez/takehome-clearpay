import { ConflictException, ForbiddenException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ReportStatus, UserRole } from '@clearpay/db';
import { DecideReportHandler } from './decide-report.handler';
import { DecideReportCommand } from './decide-report.command';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

const makeReport = (
  status = ReportStatus.SUBMITTED,
  submitterId = 'employee-1',
): ExpenseReportEntity =>
  new ExpenseReportEntity('r1', 'Trip', status, submitterId, null, null, new Date(), null, new Date(), new Date(), [], []);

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

describe('DecideReportHandler', () => {
  let handler: DecideReportHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new DecideReportHandler(repo);
  });

  it('approves a submitted report when called by an APPROVER', async () => {
    const approved = makeReport(ReportStatus.APPROVED);
    repo.findById.mockResolvedValue(makeReport());
    repo.decide.mockResolvedValue(approved);

    const result = await handler.execute(
      new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'APPROVE', undefined),
    );

    expect(result).toBe(approved);
    expect(repo.decide).toHaveBeenCalledWith('r1', {
      actorId: 'approver-1',
      decision: 'APPROVE',
      note: undefined,
    });
  });

  it('rejects a submitted report with a note', async () => {
    const rejected = makeReport(ReportStatus.REJECTED);
    repo.findById.mockResolvedValue(makeReport());
    repo.decide.mockResolvedValue(rejected);

    await handler.execute(
      new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'REJECT', 'Not eligible'),
    );

    expect(repo.decide).toHaveBeenCalledWith('r1', {
      actorId: 'approver-1',
      decision: 'REJECT',
      note: 'Not eligible',
    });
  });

  it('throws ForbiddenException (403) when an EMPLOYEE tries to decide', async () => {
    await expect(
      handler.execute(new DecideReportCommand('r1', 'u1', UserRole.EMPLOYEE, 'APPROVE', undefined)),
    ).rejects.toThrow(ForbiddenException);

    expect(repo.findById).not.toHaveBeenCalled();
  });

  it('throws NotFoundException when report does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(
      handler.execute(new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'APPROVE', undefined)),
    ).rejects.toThrow(NotFoundException);
  });

  it('throws ConflictException (409) when report is not SUBMITTED', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.DRAFT));

    await expect(
      handler.execute(new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'APPROVE', undefined)),
    ).rejects.toThrow(ConflictException);
  });

  it('throws ForbiddenException (403) when approver tries to decide their own report', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.SUBMITTED, 'approver-1'));

    await expect(
      handler.execute(new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'APPROVE', undefined)),
    ).rejects.toThrow(ForbiddenException);
  });

  it('throws UnprocessableEntityException (422) when rejecting without a note', async () => {
    repo.findById.mockResolvedValue(makeReport());

    await expect(
      handler.execute(new DecideReportCommand('r1', 'approver-1', UserRole.APPROVER, 'REJECT', undefined)),
    ).rejects.toThrow(UnprocessableEntityException);

    expect(repo.decide).not.toHaveBeenCalled();
  });
});
