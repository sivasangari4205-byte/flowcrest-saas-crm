import { Column, Entity } from 'typeorm';
import { BaseEntity } from '../../common/entities/base.entity';

@Entity('organizations')
export class Organization extends BaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  subdomain: string;

  @Column({ nullable: true })
  stripeCustomerId: string; // kept for compatibility; also used for razorpay

  @Column({ nullable: true })
  stripeSubscriptionId: string;

  @Column({ default: 'trialing' })
  planStatus: string;

  @Column({ default: true })
  isActive: boolean;

  @Column({ nullable: true, type: 'text' })
  logoUrl: string;

  @Column({ nullable: true })
  industry: string;

  @Column({ nullable: true })
  contactEmail: string;
}
