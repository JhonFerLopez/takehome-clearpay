import { UserRole } from '@clearpay/db';
import { CreateLineItemData } from '../../../domain/interfaces/report.repository.interface';

export class CreateReportCommand {
  constructor(
    public readonly actorId: string,
    public readonly actorRole: UserRole,
    public readonly title: string,
    public readonly lineItems: CreateLineItemData[],
  ) {}
}
