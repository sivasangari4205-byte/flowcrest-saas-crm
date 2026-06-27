import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { CustomerStatus } from '../../common/enums/customer-status.enum';
import { Priority } from '../../common/enums/priority.enum';
import { User } from '../../users/entities/user.entity';

@Entity('customers')
export class Customer extends TenantBaseEntity {
  @Column()
  name: string;

  @Column({ nullable: true })
  email: string;

  @Column()
  phone: string;

  @Column({ nullable: true })
  company: string;

  @Column({ nullable: true, type: 'text' })
  address: string;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @Column({ default: CustomerStatus.NEW })
  status: CustomerStatus;

  @Column({ default: Priority.MEDIUM })
  priority: Priority;

  @Column({ nullable: true })
  assignedToId: string;

  @ManyToOne(() => User, { onDelete: 'SET NULL', nullable: true })
  @JoinColumn({ name: 'assignedToId' })
  assignedTo: User;

  @Column({ nullable: true })
  createdById: string;
}
