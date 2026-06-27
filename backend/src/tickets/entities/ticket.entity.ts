import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { TicketStatus } from '../../common/enums/ticket-status.enum';
import { Priority } from '../../common/enums/priority.enum';
import { Customer } from '../../customers/entities/customer.entity';
import { User } from '../../users/entities/user.entity';

@Entity('tickets')
export class Ticket extends TenantBaseEntity {
  @Column()
  customerId: string;

  @ManyToOne(() => Customer, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'customerId' })
  customer: Customer;

  @Column()
  issue: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ default: Priority.MEDIUM })
  priority: Priority;

  @Column({ default: TicketStatus.OPEN })
  status: TicketStatus;

  @Column({ nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: User;
}
