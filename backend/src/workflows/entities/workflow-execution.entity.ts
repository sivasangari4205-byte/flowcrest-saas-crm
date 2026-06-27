import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { Workflow } from './workflow.entity';

@Entity('workflow_executions')
export class WorkflowExecution extends TenantBaseEntity {
  @Column()
  workflowId: string;

  @ManyToOne(() => Workflow, (w) => w.executions, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workflowId' })
  workflow: Workflow;

  @Column({ default: 'success' })
  status: string; // success | failed | skipped

  @Column({ nullable: true, type: 'text' })
  triggerData: string; // JSON stringified context

  @Column({ nullable: true, type: 'text' })
  resultLog: string;
}
