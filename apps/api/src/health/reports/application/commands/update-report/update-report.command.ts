import { CreateLineItemData } from '../../../domain/interfaces/report.repository.interface';

export class UpdateReportCommand {
  constructor(
    public readonly reportId: string,
    public readonly actorId: string,
    public readonly title: string | undefined,
    public readonly lineItems: CreateLineItemData[] | undefined,
  ) {}
}
