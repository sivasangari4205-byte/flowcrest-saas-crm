import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Workflow } from './entities/workflow.entity';
import { WorkflowExecution } from './entities/workflow-execution.entity';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { EmailService } from '../email/email.service';
import { WorkflowTrigger } from '../common/enums/workflow-trigger.enum';
import { WorkflowActionType } from '../common/enums/workflow-action.enum';

@Injectable()
export class WorkflowsService {
  constructor(
    @InjectRepository(Workflow) private workflowRepo: Repository<Workflow>,
    @InjectRepository(WorkflowExecution) private execRepo: Repository<WorkflowExecution>,
    private emailService: EmailService,
  ) {}

  async findAll(organizationId: string): Promise<Workflow[]> {
    return this.workflowRepo.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, organizationId: string): Promise<Workflow> {
    const w = await this.workflowRepo.findOne({ where: { id, organizationId }, relations: ['executions'] });
    if (!w) throw new NotFoundException('Workflow not found');
    return w;
  }

  async create(dto: CreateWorkflowDto, userId: string, organizationId: string): Promise<Workflow> {
    const workflow = this.workflowRepo.create({ ...dto, createdById: userId, organizationId });
    return this.workflowRepo.save(workflow);
  }

  async update(id: string, dto: Partial<CreateWorkflowDto>, organizationId: string): Promise<Workflow> {
    const workflow = await this.findOne(id, organizationId);
    Object.assign(workflow, dto);
    return this.workflowRepo.save(workflow);
  }

  async remove(id: string, organizationId: string): Promise<{ message: string }> {
    const workflow = await this.findOne(id, organizationId);
    await this.workflowRepo.remove(workflow);
    return { message: 'Workflow deleted' };
  }

  async toggle(id: string, organizationId: string): Promise<Workflow> {
    const workflow = await this.findOne(id, organizationId);
    workflow.isActive = !workflow.isActive;
    return this.workflowRepo.save(workflow);
  }

  async getExecutions(workflowId: string, organizationId: string): Promise<WorkflowExecution[]> {
    return this.execRepo.find({
      where: { workflowId, organizationId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  /**
   * Fire all matching workflows for a trigger event.
   * Called by other services (customers, pipeline, tickets).
   */
  async fire(trigger: WorkflowTrigger, context: Record<string, any>, organizationId: string): Promise<void> {
    const workflows = await this.workflowRepo.find({
      where: { trigger, isActive: true, organizationId },
    });

    for (const workflow of workflows) {
      const passed = this.evaluateConditions(workflow.conditions, context);
      const status = passed ? 'success' : 'skipped';
      let resultLog = passed ? '' : 'Conditions not met';

      if (passed) {
        try {
          for (const action of workflow.actions) {
            await this.executeAction(action, context, organizationId);
            resultLog += `✓ ${action.type}\n`;
          }
          workflow.runCount = (workflow.runCount || 0) + 1;
          await this.workflowRepo.save(workflow);
        } catch (err: any) {
          resultLog = `Error: ${err.message}`;
        }
      }

      const exec = this.execRepo.create({
        workflowId: workflow.id,
        organizationId,
        status,
        triggerData: JSON.stringify(context),
        resultLog,
      });
      await this.execRepo.save(exec);
    }
  }

  private evaluateConditions(conditions: Record<string, any>[], context: Record<string, any>): boolean {
    if (!conditions || conditions.length === 0) return true;
    return conditions.every((cond) => {
      const val = context[cond.field];
      switch (cond.operator) {
        case 'equals': return String(val) === String(cond.value);
        case 'not_equals': return String(val) !== String(cond.value);
        case 'contains': return String(val).includes(cond.value);
        case 'greater_than': return Number(val) > Number(cond.value);
        default: return true;
      }
    });
  }

  private async executeAction(action: Record<string, any>, context: Record<string, any>, _orgId: string): Promise<void> {
    switch (action.type as WorkflowActionType) {
      case WorkflowActionType.SEND_EMAIL:
        await this.emailService.sendCustom(
          action.config?.to || context.email || '',
          this.interpolate(action.config?.subject || 'Notification', context),
          this.interpolate(action.config?.body || '', context),
        );
        break;
      case WorkflowActionType.WEBHOOK:
        if (action.config?.url) {
          await fetch(action.config.url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(context),
          });
        }
        break;
      case WorkflowActionType.CREATE_ACTIVITY:
        // Activities are created by the calling service; just log
        break;
      default:
        break;
    }
  }

  private interpolate(template: string, context: Record<string, any>): string {
    return template.replace(/\{\{(\w+)\}\}/g, (_, key) => String(context[key] ?? ''));
  }
}
