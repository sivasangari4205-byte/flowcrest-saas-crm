import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lead } from './entities/lead.entity';
import { LeadNote } from './entities/lead-note.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { MoveLeadDto } from './dto/move-lead.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { LeadStage } from '../common/enums/lead-stage.enum';
import { ActivitiesService } from '../activities/activities.service';
import { ActivityType } from '../common/enums/activity-type.enum';

@Injectable()
export class PipelineService {
  constructor(
    @InjectRepository(Lead) private leadsRepo: Repository<Lead>,
    @InjectRepository(LeadNote) private notesRepo: Repository<LeadNote>,
    private activitiesService: ActivitiesService,
  ) {}

  async findAll(organizationId: string): Promise<Lead[]> {
    return this.leadsRepo.find({
      where: { organizationId },
      relations: ['customer', 'assignedTo', 'notesList'],
      order: { position: 'ASC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string, organizationId: string): Promise<Lead> {
    const lead = await this.leadsRepo.findOne({
      where: { id, organizationId },
      relations: ['customer', 'assignedTo', 'notesList'],
    });
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async create(dto: CreateLeadDto, actorName: string, actorId: string, organizationId: string): Promise<Lead> {
    const count = await this.leadsRepo.count({ where: { stage: dto.stage || LeadStage.NEW_LEAD, organizationId } });
    const lead = this.leadsRepo.create({ ...dto, position: count, organizationId });
    const saved = await this.leadsRepo.save(lead);
    await this.activitiesService.log(
      ActivityType.LEAD_UPDATED,
      `New lead "${saved.title}" created`,
      actorName,
      actorId,
      organizationId,
    );
    return this.findOne(saved.id, organizationId);
  }

  async update(id: string, dto: UpdateLeadDto, actorName: string, actorId: string, organizationId: string): Promise<Lead> {
    const lead = await this.findOne(id, organizationId);
    Object.assign(lead, dto);
    const saved = await this.leadsRepo.save(lead);
    return this.findOne(saved.id, organizationId);
  }

  async move(id: string, dto: MoveLeadDto, actorName: string, actorId: string, organizationId: string): Promise<Lead> {
    const lead = await this.findOne(id, organizationId);
    const previousStage = lead.stage;
    lead.stage = dto.stage;
    if (dto.position !== undefined) lead.position = dto.position;
    const saved = await this.leadsRepo.save(lead);

    if (previousStage !== dto.stage) {
      if (dto.stage === LeadStage.WON) {
        await this.activitiesService.log(
          ActivityType.DEAL_WON,
          `Deal "${lead.title}" worth ₹${lead.value.toLocaleString('en-IN')} was won!`,
          actorName,
          actorId,
          organizationId,
        );
      } else if (dto.stage === LeadStage.LOST) {
        await this.activitiesService.log(
          ActivityType.DEAL_LOST,
          `Deal "${lead.title}" was marked as lost`,
          actorName,
          actorId,
          organizationId,
        );
      } else {
        await this.activitiesService.log(
          ActivityType.LEAD_UPDATED,
          `Lead "${lead.title}" moved to ${dto.stage.replace('_', ' ')}`,
          actorName,
          actorId,
          organizationId,
        );
      }
    }
    return this.findOne(saved.id, organizationId);
  }

  async remove(id: string, organizationId: string): Promise<{ message: string }> {
    const lead = await this.findOne(id, organizationId);
    await this.leadsRepo.remove(lead);
    return { message: 'Lead removed successfully' };
  }

  async addNote(leadId: string, dto: CreateNoteDto, authorName: string, organizationId: string): Promise<LeadNote> {
    await this.findOne(leadId, organizationId); // ensure exists
    const note = this.notesRepo.create({ leadId, content: dto.content, authorName, organizationId });
    return this.notesRepo.save(note);
  }

  // ---- Aggregations for dashboard/reports ----
  async countByStage(organizationId: string): Promise<Record<string, number>> {
    const leads = await this.leadsRepo.find({ where: { organizationId } });
    const result: Record<string, number> = {};
    for (const stage of Object.values(LeadStage)) {
      result[stage] = leads.filter((l) => l.stage === stage).length;
    }
    return result;
  }

  async totalRevenue(organizationId: string): Promise<number> {
    const won = await this.leadsRepo.find({ where: { stage: LeadStage.WON, organizationId } });
    return won.reduce((sum, l) => sum + Number(l.value || 0), 0);
  }

  async dealsWonCount(organizationId: string): Promise<number> {
    return this.leadsRepo.count({ where: { stage: LeadStage.WON, organizationId } });
  }

  async dealsLostCount(organizationId: string): Promise<number> {
    return this.leadsRepo.count({ where: { stage: LeadStage.LOST, organizationId } });
  }

  async monthlyRevenue(organizationId: string): Promise<{ month: string; revenue: number }[]> {
    const won = await this.leadsRepo.find({ where: { stage: LeadStage.WON, organizationId } });
    const map = new Map<string, number>();
    for (const lead of won) {
      const d = new Date(lead.updatedAt);
      const key = d.toLocaleString('en-US', { month: 'short', year: '2-digit' });
      map.set(key, (map.get(key) || 0) + Number(lead.value || 0));
    }
    return Array.from(map.entries()).map(([month, revenue]) => ({ month, revenue }));
  }
}
