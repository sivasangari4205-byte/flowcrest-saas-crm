import { Column, Entity, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { LeadStage } from '../../common/enums/lead-stage.enum';
import { Priority } from '../../common/enums/priority.enum';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';
import { LeadNote } from './lead-note.entity';

@Entity('leads')
export class Lead extends TenantBaseEntity {
  @Column()
  title: string;

  @Column()
  customerId: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @Column({ default: LeadStage.NEW_LEAD })
  stage: LeadStage;

  @Column({ default: Priority.MEDIUM })
  priority: Priority;

  @Column({ type: 'float', default: 0 })
  value: number; // deal value in rupees

  @Column({ nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: User;

  @Column({ default: 0 })
  position: number; // order within a stage column

  @OneToMany(() => LeadNote, (n) => n.lead)
  notesList: LeadNote[];
}
