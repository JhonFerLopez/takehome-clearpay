import { UserRole, ReportStatus } from '@clearpay/db';
import { ListReportsHandler } from './list-reports.handler';
import { ListReportsQuery } from './list-reports.query';
import { IReportRepository } from '../../../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../../../domain/entities/expense-report.entity';

const makeReport = (id: string, submitterId: string, status: ReportStatus): ExpenseReportEntity =>
  new ExpenseReportEntity(id, 'Report', status, submitterId, null, null, null, null, new Date(), new Date(), [], []);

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

describe('ListReportsHandler', () => {
  let handler: ListReportsHandler;
  let repo: jest.Mocked<IReportRepository>;

  beforeEach(() => {
    repo = makeRepo();
    handler = new ListReportsHandler(repo);
  });

  it('passes EMPLOYEE filter to repository', async () => {
    repo.list.mockResolvedValue([makeReport('r1', 'emp-1', ReportStatus.DRAFT)]);

    const result = await handler.execute(new ListReportsQuery('emp-1', UserRole.EMPLOYEE));

    expect(repo.list).toHaveBeenCalledWith({ actorId: 'emp-1', actorRole: UserRole.EMPLOYEE });
    expect(result).toHaveLength(1);
  });

  it('passes APPROVER filter to repository', async () => {
    const reports = [
      makeReport('r1', 'emp-1', ReportStatus.SUBMITTED),
      makeReport('r2', 'apr-1', ReportStatus.APPROVED),
    ];
    repo.list.mockResolvedValue(reports);

    const result = await handler.execute(new ListReportsQuery('apr-1', UserRole.APPROVER));

    expect(repo.list).toHaveBeenCalledWith({ actorId: 'apr-1', actorRole: UserRole.APPROVER });
    expect(result).toHaveLength(2);
  });
});
