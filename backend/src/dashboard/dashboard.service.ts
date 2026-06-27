import { Injectable } from '@nestjs/common';
import { CustomersService } from '../customers/customers.service';
import { PipelineService } from '../pipeline/pipeline.service';
import { TicketsService } from '../tickets/tickets.service';
import { ActivitiesService } from '../activities/activities.service';

@Injectable()
export class DashboardService {
  constructor(
    private customersService: CustomersService,
    private pipelineService: PipelineService,
    private ticketsService: TicketsService,
    private activitiesService: ActivitiesService,
  ) {}

  async getOverview(organizationId: string) {
    const [
      totalCustomers,
      leads,
      dealsWon,
      revenue,
      openTickets,
      stageBreakdown,
      monthlyRevenue,
      recentActivities,
    ] = await Promise.all([
      this.customersService.count(organizationId),
      this.pipelineService.findAll(organizationId),
      this.pipelineService.dealsWonCount(organizationId),
      this.pipelineService.totalRevenue(organizationId),
      this.ticketsService.countOpen(organizationId),
      this.pipelineService.countByStage(organizationId),
      this.pipelineService.monthlyRevenue(organizationId),
      this.activitiesService.recent(organizationId, 8),
    ]);

    return {
      cards: {
        totalCustomers,
        totalLeads: leads.length,
        dealsWon,
        revenue,
        openTickets,
      },
      leadStatusChart: stageBreakdown,
      monthlyRevenueChart: monthlyRevenue,
      recentActivities,
    };
  }
}
