import { UserRole } from '@clearpay/db';

export class DecideReportCommand {
  constructor(
    public readonly reportId: string,
    public readonly actorId: string,
    public readonly actorRole: UserRole,
    public readonly decision: 'APPROVE' | 'REJECT',
    public readonly note: string | undefined,
  ) {}
}
