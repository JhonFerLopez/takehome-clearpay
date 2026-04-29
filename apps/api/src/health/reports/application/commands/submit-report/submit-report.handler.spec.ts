import { ConflictException, ForbiddenException, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { ReportStatus, LineItemCategory } from '@clearpay/db';
import Decimal from 'decimal.js';
import { SubmitReportHandler } from './submit-report.handler';
import { SubmitReportCommand } from './submit-report.command';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';
import { ExpenseLineItemEntity } from '../../../domain/entities/expense-line-item.entity';

const makeLineItem = (): ExpenseLineItemEntity =>
  new ExpenseLineItemEntity('li1', LineItemCategory.TRAVEL, 'Flight', new Decimal('450.00'), new Date(), 'r1');

const makeReport = (
  status = ReportStatus.DRAFT,
  submitterId = 'owner-1',
  lineItems: ExpenseLineItemEntity[] = [makeLineItem()],
): ExpenseReportEntity =>
  new ExpenseReportEntity('r1', 'Trip', status, submitterId, null, null, null, null, new Date(), new Date(), lineItems, []);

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

describe('SubmitReportHandler', () => {
  let handler: SubmitReportHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new SubmitReportHandler(repo);
  });

  it('submits a draft report with line items when called by the owner', async () => {
    const submitted = makeReport(ReportStatus.SUBMITTED);
    repo.findById.mockResolvedValue(makeReport());
    repo.submit.mockResolvedValue(submitted);

    const result = await handler.execute(new SubmitReportCommand('r1', 'owner-1'));

    expect(result).toBe(submitted);
    expect(repo.submit).toHaveBeenCalledWith('r1', 'owner-1');
  });

  it('throws NotFoundException when the report does not exist', async () => {
    repo.findById.mockResolvedValue(null);

    await expect(handler.execute(new SubmitReportCommand('r1', 'owner-1'))).rejects.toThrow(NotFoundException);
  });

  it('throws ForbiddenException (403) when actor is not the owner', async () => {
    repo.findById.mockResolvedValue(makeReport());

    await expect(handler.execute(new SubmitReportCommand('r1', 'other-user'))).rejects.toThrow(ForbiddenException);
  });

  it('throws ConflictException (409) when report is not DRAFT', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.SUBMITTED));

    await expect(handler.execute(new SubmitReportCommand('r1', 'owner-1'))).rejects.toThrow(ConflictException);
  });

  it('throws UnprocessableEntityException (422) when report has no line items', async () => {
    repo.findById.mockResolvedValue(makeReport(ReportStatus.DRAFT, 'owner-1', []));

    await expect(handler.execute(new SubmitReportCommand('r1', 'owner-1'))).rejects.toThrow(UnprocessableEntityException);

    expect(repo.submit).not.toHaveBeenCalled();
  });
});
