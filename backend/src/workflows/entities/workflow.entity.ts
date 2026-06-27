import { Column, Entity, OneToMany } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { WorkflowExecution } from './workflow-execution.entity';

@Entity('workflows')
export class Workflow extends TenantBaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true, type: 'text' })
  description: string;

  @Column()
  trigger: string; // WorkflowTrigger enum value

  @Column({ type: 'jsonb', default: [] })
  conditions: Record<string, any>[]; // [{field, operator, value}]

  @Column({ type: 'jsonb', default: [] })
  actions: Record<string, any>[]; // [{type, config}]

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  runCount: number;

  @Column({ nullable: true })
  createdById: string;

  @OneToMany(() => WorkflowExecution, (e) => e.workflow)
  executions: WorkflowExecution[];
}
