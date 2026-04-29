import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CommandBus, QueryBus } from '@nestjs/cqrs';
import { Request } from 'express';
import Decimal from 'decimal.js';
import { AuthGuard } from '@shared/guards/auth.guard';
import { CreateReportDto } from '../../application/dtos/create-report.dto';
import { UpdateReportDto } from '../../application/dtos/update-report.dto';
import { DecisionDto } from '../../application/dtos/decision.dto';
import {
  AuditEventResponseDto,
  LineItemResponseDto,
  ReportDetailResponseDto,
  ReportSummaryResponseDto,
} from '../../application/dtos/report-response.dto';
import { CreateReportCommand } from '../../application/commands/create-report/create-report.command';
import { UpdateReportCommand } from '../../application/commands/update-report/update-report.command';
import { SubmitReportCommand } from '../../application/commands/submit-report/submit-report.command';
import { DecideReportCommand } from '../../application/commands/decide-report/decide-report.command';
import { MarkPaidCommand } from '../../application/commands/mark-paid/mark-paid.command';
import { ListReportsQuery } from '../../application/queries/list-reports/list-reports.query';
import { GetReportQuery } from '../../application/queries/get-report/get-report.query';
import { ExpenseReportEntity } from '../../domain/entities/expense-report.entity';
import { CreateLineItemData } from '../../domain/interfaces/report.repository.interface';
import { LineItemDto } from '../../application/dtos/line-item.dto';

@Controller('reports')
@UseGuards(AuthGuard)
export class ReportsController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateReportDto, @Req() req: Request): Promise<ReportSummaryResponseDto> {
    const report = await this.commandBus.execute<CreateReportCommand, ExpenseReportEntity>(
      new CreateReportCommand(
        req.session.userId!,
        req.session.userRole!,
        dto.title,
        this.toLineItemData(dto.lineItems ?? []),
      ),
    );
    return this.toSummary(report);
  }

  @Get()
  async list(@Req() req: Request): Promise<ReportSummaryResponseDto[]> {
    const reports = await this.queryBus.execute<ListReportsQuery, ExpenseReportEntity[]>(
      new ListReportsQuery(req.session.userId!, req.session.userRole!),
    );
    return reports.map((r) => this.toSummary(r));
  }

  @Get(':id')
  async getById(@Param('id') id: string, @Req() req: Request): Promise<ReportDetailResponseDto> {
    const report = await this.queryBus.execute<GetReportQuery, ExpenseReportEntity>(
      new GetReportQuery(id, req.session.userId!, req.session.userRole!),
    );
    return this.toDetail(report);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateReportDto,
    @Req() req: Request,
  ): Promise<ReportSummaryResponseDto> {
    const report = await this.commandBus.execute<UpdateReportCommand, ExpenseReportEntity>(
      new UpdateReportCommand(
        id,
        req.session.userId!,
        dto.title,
        dto.lineItems !== undefined ? this.toLineItemData(dto.lineItems) : undefined,
      ),
    );
    return this.toSummary(report);
  }

  @Post(':id/submit')
  @HttpCode(HttpStatus.OK)
  async submit(@Param('id') id: string, @Req() req: Request): Promise<ReportSummaryResponseDto> {
    console.log("aqui debe estar el reporte ", id);
    const report = await this.commandBus.execute<SubmitReportCommand, ExpenseReportEntity>(
      new SubmitReportCommand(id, req.session.userId!),
    );
    return this.toSummary(report);
  }

  @Post(':id/decision')
  @HttpCode(HttpStatus.OK)
  async decide(
    @Param('id') id: string,
    @Body() dto: DecisionDto,
    @Req() req: Request,
  ): Promise<ReportSummaryResponseDto> {
    const report = await this.commandBus.execute<DecideReportCommand, ExpenseReportEntity>(
      new DecideReportCommand(id, req.session.userId!, req.session.userRole!, dto.decision, dto.note),
    );
    return this.toSummary(report);
  }

  @Post(':id/mark-paid')
  @HttpCode(HttpStatus.OK)
  async markPaid(@Param('id') id: string, @Req() req: Request): Promise<ReportSummaryResponseDto> {
    const report = await this.commandBus.execute<MarkPaidCommand, ExpenseReportEntity>(
      new MarkPaidCommand(id, req.session.userId!, req.session.userRole!),
    );
    return this.toSummary(report);
  }

  private toLineItemData(items: LineItemDto[]): CreateLineItemData[] {
    return items.map((item) => ({
      category: item.category,
      description: item.description,
      amount: new Decimal(item.amount),
      incurredOn: new Date(item.incurredOn),
    }));
  }

  private toSummary(report: ExpenseReportEntity): ReportSummaryResponseDto {
    return {
      id: report.id,
      title: report.title,
      status: report.status,
      totalAmount: report.totalAmount.toFixed(2),
      submitterId: report.submitterId,
      decidedById: report.decidedById,
      createdAt: report.createdAt.toISOString(),
      updatedAt: report.updatedAt.toISOString(),
    };
  }

  private toDetail(report: ExpenseReportEntity): ReportDetailResponseDto {
    const lineItems: LineItemResponseDto[] = report.lineItems.map((li) => ({
      id: li.id,
      category: li.category,
      description: li.description,
      amount: li.amount.toFixed(2),
      incurredOn: li.incurredOn.toISOString().split('T')[0]!,
    }));

    const auditEvents: AuditEventResponseDto[] = report.auditEvents.map((ae) => ({
      id: ae.id,
      eventType: ae.eventType,
      actorId: ae.actorId,
      payload: ae.payload,
      createdAt: ae.createdAt.toISOString(),
    }));

    return {
      ...this.toSummary(report),
      submittedAt: report.submittedAt?.toISOString() ?? null,
      decidedAt: report.decidedAt?.toISOString() ?? null,
      decisionNote: report.decisionNote,
      lineItems,
      auditEvents,
    };
  }
}
