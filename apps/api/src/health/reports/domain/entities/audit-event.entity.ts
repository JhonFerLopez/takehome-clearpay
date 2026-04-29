import { AuditEventType } from '@clearpay/db';

export class AuditEventEntity {
  constructor(
    public readonly id: string,
    public readonly eventType: AuditEventType,
    public readonly payload: Record<string, unknown> | null,
    public readonly actorId: string,
    public readonly reportId: string,
    public readonly createdAt: Date,
  ) {}
}
