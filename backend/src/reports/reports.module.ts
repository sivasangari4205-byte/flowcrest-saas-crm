import { Module } from '@nestjs/common';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { PipelineModule } from '../pipeline/pipeline.module';
import { TicketsModule } from '../tickets/tickets.module';

@Module({
  imports: [PipelineModule, TicketsModule],
  controllers: [ReportsController],
  providers: [ReportsService],
})
export class ReportsModule {}
