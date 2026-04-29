import { LineItemCategory, UserRole } from '@clearpay/db';
import Decimal from 'decimal.js';
import { ExpenseReportEntity } from '../entities/expense-report.entity';

export const REPORT_REPOSITORY = Symbol('REPORT_REPOSITORY');

export interface CreateLineItemData {
  category: LineItemCategory;
  description: string;
  amount: Decimal;
  incurredOn: Date;
}

export interface CreateReportData {
  submitterId: string;
  title: string;
  lineItems: CreateLineItemData[];
}

export interface UpdateReportData {
  title?: string;
  lineItems?: CreateLineItemData[];
}

export interface DecideReportData {
  actorId: string;
  decision: 'APPROVE' | 'REJECT';
  note?: string;
}

export interface ReportListFilter {
  actorId: string;
  actorRole: UserRole;
}

export interface IReportRepository {
  create(data: CreateReportData): Promise<ExpenseReportEntity>;
  /** Includes lineItems; auditEvents is empty array */
  findById(id: string): Promise<ExpenseReportEntity | null>;
  /** Includes lineItems + auditEvents ordered by createdAt asc */
  findByIdWithAudit(id: string): Promise<ExpenseReportEntity | null>;
  list(filter: ReportListFilter): Promise<ExpenseReportEntity[]>;
  update(id: string, actorId: string, data: UpdateReportData): Promise<ExpenseReportEntity>;
  submit(id: string, actorId: string): Promise<ExpenseReportEntity>;
  decide(id: string, data: DecideReportData): Promise<ExpenseReportEntity>;
  markPaid(id: string, actorId: string): Promise<ExpenseReportEntity>;
}
