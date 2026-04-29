import { AuditEventType, LineItemCategory, ReportStatus } from '@clearpay/db';

export interface LineItemResponseDto {
  id: string;
  category: LineItemCategory;
  description: string;
  amount: string;
  incurredOn: string;
}

export interface AuditEventResponseDto {
  id: string;
  eventType: AuditEventType;
  actorId: string;
  payload: Record<string, unknown> | null;
  createdAt: string;
}

export interface ReportSummaryResponseDto {
  id: string;
  title: string;
  status: ReportStatus;
  totalAmount: string;
  submitterId: string;
  decidedById: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ReportDetailResponseDto extends ReportSummaryResponseDto {
  submittedAt: string | null;
  decidedAt: string | null;
  decisionNote: string | null;
  lineItems: LineItemResponseDto[];
  auditEvents: AuditEventResponseDto[];
}
