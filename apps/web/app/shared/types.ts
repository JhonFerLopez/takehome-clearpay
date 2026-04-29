import type { AuditEventType, LineItemCategory, ReportStatus, UserRole } from '@clearpay/db';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface LineItemResponse {
  id: string;
  category: LineItemCategory;
  description: string;
  /** Decimal serialised as string, e.g. "42.50" */
  amount: string;
  /** ISO date string YYYY-MM-DD */
  incurredOn: string;
}

export interface AuditEventResponse {
  id: string;
  eventType: AuditEventType;
  actorId: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface ReportSummary {
  id: string;
  title: string;
  status: ReportStatus;
  /** Decimal serialised as string, e.g. "150.00" */
  totalAmount: string;
  submitterId: string;
  decidedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReportDetail extends ReportSummary {
  submittedAt: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  lineItems: LineItemResponse[];
  auditEvents: AuditEventResponse[];
}
