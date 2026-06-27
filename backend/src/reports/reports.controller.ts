import { Controller, Get, Res, UseGuards } from '@nestjs/common';
import { Response } from 'express';
import { ReportsService } from './reports.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('reports')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN)
export class ReportsController {
  constructor(private reportsService: ReportsService) {}

  @Get('summary')
  getSummary(@CurrentUser('organizationId') organizationId: string) {
    return this.reportsService.getSummary(organizationId);
  }

  @Get('export/csv')
  async exportCsv(
    @CurrentUser('organizationId') organizationId: string,
    @Res() res: Response,
  ) {
    const csv = await this.reportsService.exportCsv(organizationId);
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="flowcrest-report.csv"');
    res.send(csv);
  }

  @Get('export/excel')
  async exportExcel(
    @CurrentUser('organizationId') organizationId: string,
    @Res() res: Response,
  ) {
    const buffer = await this.reportsService.exportExcel(organizationId);
    res.setHeader(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
    res.setHeader('Content-Disposition', 'attachment; filename="flowcrest-report.xlsx"');
    res.send(buffer);
  }
}
