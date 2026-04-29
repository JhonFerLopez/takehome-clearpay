import { Injectable } from '@nestjs/common';
import { ConflictException } from '@nestjs/common';
import { AuditEventType, ReportStatus, UserRole } from '@clearpay/db';
import Decimal from 'decimal.js';
import { PrismaService } from '../../../prisma/prisma.service';
import {
  CreateReportData,
  DecideReportData,
  IReportRepository,
  ReportListFilter,
  UpdateReportData,
} from '../domain/interfaces/report.repository.interface';
import { ExpenseReportEntity } from '../domain/entities/expense-report.entity';
import { ExpenseLineItemEntity } from '../domain/entities/expense-line-item.entity';
import { AuditEventEntity } from '../domain/entities/audit-event.entity';

type PrismaReportRow = Awaited<ReturnType<PrismaService['expenseReport']['findUniqueOrThrow']>> & {
  lineItems: Array<{
    id: string;
    category: string;
    description: string;
    amount: { toString(): string };
    incurredOn: Date;
    reportId: string;
  }>;
  auditEvents: Array<{
    id: string;
    eventType: string;
    payload: unknown;
    actorId: string;
    reportId: string;
    createdAt: Date;
  }>;
};

@Injectable()
export class PrismaReportRepository implements IReportRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: CreateReportData): Promise<ExpenseReportEntity> {
    const row = await this.prisma.$transaction(async (tx) => {
      return tx.expenseReport.create({
        data: {
          title: data.title,
          submitterId: data.submitterId,
          status: ReportStatus.DRAFT,
          lineItems: {
            create: data.lineItems.map((item) => ({
              category: item.category,
              description: item.description,
              amount: item.amount.toString(),
              incurredOn: item.incurredOn,
            })),
          },
          auditEvents: {
            create: {
              eventType: AuditEventType.CREATED,
              actorId: data.submitterId,
              payload: { title: data.title },
            },
          },
        },
        include: { lineItems: true, auditEvents: true },
      });
    });
    return this.toEntity(row as PrismaReportRow);
  }

  async findById(id: string): Promise<ExpenseReportEntity | null> {
    const row = await this.prisma.expenseReport.findUnique({
      where: { id },
      include: { lineItems: true },
    });
    if (!row) return null;
    return this.toEntity({ ...row, auditEvents: [] } as unknown as PrismaReportRow);
  }

  async findByIdWithAudit(id: string): Promise<ExpenseReportEntity | null> {
    const row = await this.prisma.expenseReport.findUnique({
      where: { id },
      include: {
        lineItems: true,
        auditEvents: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!row) return null;
    return this.toEntity(row as unknown as PrismaReportRow);
  }

  async list(filter: ReportListFilter): Promise<ExpenseReportEntity[]> {
    const where =
      filter.actorRole === UserRole.EMPLOYEE
        ? { submitterId: filter.actorId }
        : {
            OR: [
              { status: ReportStatus.SUBMITTED },
              { decidedById: filter.actorId },
            ],
          };

    const rows = await this.prisma.expenseReport.findMany({
      where,
      include: { lineItems: true },
      orderBy: { updatedAt: 'desc' },
    });

    return rows.map((r) => this.toEntity({ ...r, auditEvents: [] } as unknown as PrismaReportRow));
  }

  async update(id: string, actorId: string, data: UpdateReportData): Promise<ExpenseReportEntity> {
    const row = await this.prisma.$transaction(async (tx) => {
      if (data.lineItems !== undefined) {
        await tx.expenseLineItem.deleteMany({ where: { reportId: id } });
      }

      return tx.expenseReport.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.lineItems !== undefined
            ? {
                lineItems: {
                  create: data.lineItems.map((item) => ({
                    category: item.category,
                    description: item.description,
                    amount: item.amount.toString(),
                    incurredOn: item.incurredOn,
                  })),
                },
              }
            : {}),
          auditEvents: {
            create: {
              eventType: AuditEventType.UPDATED,
              actorId,
              payload: {
                changedFields: [
                  ...(data.title !== undefined ? ['title'] : []),
                  ...(data.lineItems !== undefined ? ['lineItems'] : []),
                ],
                ...(data.title !== undefined ? { newTitle: data.title } : {}),
              },
            },
          },
        },
        include: { lineItems: true, auditEvents: { orderBy: { createdAt: 'asc' } } },
      });
    });
    return this.toEntity(row as unknown as PrismaReportRow);
  }

  async submit(id: string, actorId: string): Promise<ExpenseReportEntity> {
    const row = await this.prisma.$transaction(async (tx) => {
      return tx.expenseReport.update({
        where: { id },
        data: {
          status: ReportStatus.SUBMITTED,
          submittedAt: new Date(),
          auditEvents: {
            create: { eventType: AuditEventType.SUBMITTED, actorId, payload: {} },
          },
        },
        include: { lineItems: true, auditEvents: { orderBy: { createdAt: 'asc' } } },
      });
    });
    return this.toEntity(row as unknown as PrismaReportRow);
  }

  async decide(id: string, data: DecideReportData): Promise<ExpenseReportEntity> {
    const newStatus = data.decision === 'APPROVE' ? ReportStatus.APPROVED : ReportStatus.REJECTED;
    const eventType = data.decision === 'APPROVE' ? AuditEventType.APPROVED : AuditEventType.REJECTED;

    return this.prisma.$transaction(async (tx) => {
      // Atomic: only proceeds if still SUBMITTED — handles the concurrent-decision race
      const updated = await tx.expenseReport.updateMany({
        where: { id, status: ReportStatus.SUBMITTED },
        data: {
          status: newStatus,
          decidedById: data.actorId,
          decisionNote: data.note ?? null,
          decidedAt: new Date(),
        },
      });

      if (updated.count === 0) {
        throw new ConflictException('Report has already been decided by another approver');
      }

      await tx.auditEvent.create({
        data: {
          eventType,
          actorId: data.actorId,
          reportId: id,
          payload: {
            decision: data.decision,
            ...(data.note !== undefined ? { note: data.note } : {}),
          },
        },
      });

      const row = await tx.expenseReport.findUniqueOrThrow({
        where: { id },
        include: { lineItems: true, auditEvents: { orderBy: { createdAt: 'asc' } } },
      });
      return this.toEntity(row as unknown as PrismaReportRow);
    });
  }

  async markPaid(id: string, actorId: string): Promise<ExpenseReportEntity> {
    const row = await this.prisma.$transaction(async (tx) => {
      return tx.expenseReport.update({
        where: { id },
        data: {
          status: ReportStatus.PAID,
          auditEvents: {
            create: { eventType: AuditEventType.PAID, actorId, payload: {} },
          },
        },
        include: { lineItems: true, auditEvents: { orderBy: { createdAt: 'asc' } } },
      });
    });
    return this.toEntity(row as unknown as PrismaReportRow);
  }

  private toEntity(row: PrismaReportRow): ExpenseReportEntity {
    const lineItems = row.lineItems.map(
      (li) =>
        new ExpenseLineItemEntity(
          li.id,
          li.category as ExpenseLineItemEntity['category'],
          li.description,
          new Decimal(li.amount.toString()),
          li.incurredOn,
          li.reportId,
        ),
    );

    const auditEvents = row.auditEvents.map(
      (ae) =>
        new AuditEventEntity(
          ae.id,
          ae.eventType as AuditEventEntity['eventType'],
          ae.payload as Record<string, unknown> | null,
          ae.actorId,
          ae.reportId,
          ae.createdAt,
        ),
    );

    return new ExpenseReportEntity(
      row.id,
      row.title,
      row.status as ReportStatus,
      row.submitterId,
      row.decidedById,
      row.decisionNote,
      row.submittedAt,
      row.decidedAt,
      row.createdAt,
      row.updatedAt,
      lineItems,
      auditEvents,
    );
  }
}
