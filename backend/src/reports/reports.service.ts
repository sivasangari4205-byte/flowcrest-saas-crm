import { Injectable } from '@nestjs/common';
import * as ExcelJS from 'exceljs';
import { PipelineService } from '../pipeline/pipeline.service';
import { TicketsService } from '../tickets/tickets.service';

@Injectable()
export class ReportsService {
  constructor(
    private pipelineService: PipelineService,
    private ticketsService: TicketsService,
  ) {}

  async getSummary(organizationId: string) {
    const [totalRevenue, dealsWon, dealsLost, ticketsClosed, leads, monthlyRevenue] =
      await Promise.all([
        this.pipelineService.totalRevenue(organizationId),
        this.pipelineService.dealsWonCount(organizationId),
        this.pipelineService.dealsLostCount(organizationId),
        this.ticketsService.countClosed(organizationId),
        this.pipelineService.findAll(organizationId),
        this.pipelineService.monthlyRevenue(organizationId),
      ]);

    return {
      totalRevenue,
      dealsWon,
      dealsLost,
      ticketsClosed,
      totalDeals: leads.length,
      monthlyRevenue,
    };
  }

  private async buildRows(organizationId: string) {
    const leads = await this.pipelineService.findAll(organizationId);
    return leads.map((l) => ({
      title: l.title,
      customer: l.customer?.name || '',
      stage: l.stage,
      priority: l.priority,
      value: l.value,
      assignedTo: l.assignedTo?.name || 'Unassigned',
      createdAt: l.createdAt,
    }));
  }

  async exportCsv(organizationId: string): Promise<string> {
    const rows = await this.buildRows(organizationId);
    const header = 'Title,Customer,Stage,Priority,Value (INR),Assigned To,Created At\n';
    const body = rows
      .map((r) =>
        [
          `"${r.title}"`,
          `"${r.customer}"`,
          r.stage,
          r.priority,
          r.value,
          `"${r.assignedTo}"`,
          new Date(r.createdAt).toLocaleDateString('en-IN'),
        ].join(','),
      )
      .join('\n');
    return header + body;
  }

  async exportExcel(organizationId: string): Promise<ExcelJS.Buffer> {
    const rows = await this.buildRows(organizationId);
    const workbook = new ExcelJS.Workbook();
    const sheet = workbook.addWorksheet('Pipeline Report');

    sheet.columns = [
      { header: 'Title', key: 'title', width: 28 },
      { header: 'Customer', key: 'customer', width: 22 },
      { header: 'Stage', key: 'stage', width: 16 },
      { header: 'Priority', key: 'priority', width: 12 },
      { header: 'Value (INR)', key: 'value', width: 16 },
      { header: 'Assigned To', key: 'assignedTo', width: 20 },
      { header: 'Created At', key: 'createdAt', width: 16 },
    ];

    sheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
    sheet.getRow(1).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF7C3AED' },
    };

    rows.forEach((r) => {
      sheet.addRow({
        ...r,
        createdAt: new Date(r.createdAt).toLocaleDateString('en-IN'),
      });
    });

    return workbook.xlsx.writeBuffer();
  }
}
