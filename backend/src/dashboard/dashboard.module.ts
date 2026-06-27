import { Module } from '@nestjs/common';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';
import { UsersModule } from '../users/users.module';
import { CustomersModule } from '../customers/customers.module';
import { PipelineModule } from '../pipeline/pipeline.module';
import { TicketsModule } from '../tickets/tickets.module';
import { ActivitiesModule } from '../activities/activities.module';

@Module({
  imports: [UsersModule, CustomersModule, PipelineModule, TicketsModule, ActivitiesModule],
  controllers: [DashboardController],
  providers: [DashboardService],
})
export class DashboardModule {}
