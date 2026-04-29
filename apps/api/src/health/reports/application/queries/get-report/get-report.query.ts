import { UserRole } from '@clearpay/db';

export class GetReportQuery {
  constructor(
    public readonly reportId: string,
    public readonly actorId: string,
    public readonly actorRole: UserRole,
  ) {}
}
