import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { TicketStatus } from '../common/enums/ticket-status.enum';
import { ActivitiesService } from '../activities/activities.service';
import { ActivityType } from '../common/enums/activity-type.enum';
import { WorkflowsService } from '../workflows/workflows.service';
import { WorkflowTrigger } from '../common/enums/workflow-trigger.enum';

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket) private ticketsRepo: Repository<Ticket>,
    private activitiesService: ActivitiesService,
    private workflowsService: WorkflowsService,
  ) {}

  async findAll(organizationId: string): Promise<Ticket[]> {
    return this.ticketsRepo.find({
      where: { organizationId },
      relations: ['customer', 'assignedTo'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, organizationId?: string): Promise<Ticket> {
    const where: any = { id };
    if (organizationId) where.organizationId = organizationId;
    const ticket = await this.ticketsRepo.findOne({ where, relations: ['customer', 'assignedTo'] });
    if (!ticket) throw new NotFoundException('Ticket not found');
    return ticket;
  }

  async create(dto: CreateTicketDto, actorName: string, actorId: string, organizationId: string): Promise<Ticket> {
    const ticket = this.ticketsRepo.create({ ...dto, organizationId });
    const saved = await this.ticketsRepo.save(ticket);
    await this.activitiesService.log(
      ActivityType.TICKET_CREATED,
      `New support ticket #${saved.id.slice(0, 6).toUpperCase()} created`,
      actorName,
      actorId,
      organizationId,
    );
    const full = await this.findOne(saved.id);
    this.workflowsService.fire(WorkflowTrigger.TICKET_CREATED, {
      issue: saved.issue,
      priority: saved.priority,
      customerName: full.customer?.name || '',
      email: full.customer?.email || '',
      ticketId: saved.id,
    }, organizationId).catch(() => {});
    return full;
  }

  async update(id: string, dto: UpdateTicketDto, actorName: string, actorId: string, organizationId: string): Promise<Ticket> {
    const ticket = await this.findOne(id, organizationId);
    const wasOpen = ticket.status !== TicketStatus.CLOSED;
    Object.assign(ticket, dto);
    const saved = await this.ticketsRepo.save(ticket);
    if (wasOpen && saved.status === TicketStatus.CLOSED) {
      await this.activitiesService.log(
        ActivityType.TICKET_CLOSED,
        `Ticket #${saved.id.slice(0, 6).toUpperCase()} was closed`,
        actorName,
        actorId,
        organizationId,
      );
      this.workflowsService.fire(WorkflowTrigger.TICKET_CLOSED, {
        issue: ticket.issue,
        ticketId: saved.id,
        email: ticket.customer?.email || '',
      }, organizationId).catch(() => {});
    }
    return this.findOne(saved.id);
  }

  async remove(id: string, organizationId: string): Promise<{ message: string }> {
    const ticket = await this.findOne(id, organizationId);
    await this.ticketsRepo.remove(ticket);
    return { message: 'Ticket deleted successfully' };
  }

  async countOpen(organizationId: string): Promise<number> {
    return this.ticketsRepo.count({
      where: [{ status: TicketStatus.OPEN, organizationId }, { status: TicketStatus.IN_PROGRESS, organizationId }],
    });
  }

  async countClosed(organizationId: string): Promise<number> {
    return this.ticketsRepo.count({ where: { status: TicketStatus.CLOSED, organizationId } });
  }

  async countByStatus(organizationId: string): Promise<Record<string, number>> {
    const tickets = await this.ticketsRepo.find({ where: { organizationId } });
    const result: Record<string, number> = {};
    for (const status of Object.values(TicketStatus)) {
      result[status] = tickets.filter((t) => t.status === status).length;
    }
    return result;
  }
}
