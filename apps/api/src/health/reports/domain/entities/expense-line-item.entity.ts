import { LineItemCategory } from '@clearpay/db';
import Decimal from 'decimal.js';

export class ExpenseLineItemEntity {
  constructor(
    public readonly id: string,
    public readonly category: LineItemCategory,
    public readonly description: string,
    public readonly amount: Decimal,
    public readonly incurredOn: Date,
    public readonly reportId: string,
  ) {}
}
