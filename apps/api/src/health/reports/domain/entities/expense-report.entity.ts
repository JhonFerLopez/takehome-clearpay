import { ReportStatus } from '@clearpay/db';
import Decimal from 'decimal.js';
import { ExpenseLineItemEntity } from './expense-line-item.entity';
import { AuditEventEntity } from './audit-event.entity';

export class ExpenseReportEntity {
  constructor(
    public readonly id: string,
    public readonly title: string,
    public readonly status: ReportStatus,
    public readonly submitterId: string,
    public readonly decidedById: string | null,
    public readonly decisionNote: string | null,
    public readonly submittedAt: Date | null,
    public readonly decidedAt: Date | null,
    public readonly createdAt: Date,
    public readonly updatedAt: Date,
    public readonly lineItems: ExpenseLineItemEntity[],
    public readonly auditEvents: AuditEventEntity[],
  ) {}

  get totalAmount(): Decimal {
    return this.lineItems.reduce((acc, item) => acc.add(item.amount), new Decimal(0));
  }
}
