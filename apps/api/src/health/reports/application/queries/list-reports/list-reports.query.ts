import { UserRole } from '@clearpay/db';

export class ListReportsQuery {
  constructor(
    public readonly actorId: string,
    public readonly actorRole: UserRole,
  ) {}
}
