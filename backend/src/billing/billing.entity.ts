import { Column, Entity } from 'typeorm';
import { TenantBaseEntity } from '../common/entities/tenant-base.entity';

@Entity('subscriptions')
export class Subscription extends TenantBaseEntity {
  @Column({ default: 'trialing' })
  plan: string; // trialing | starter | pro | enterprise

  @Column({ default: 'trialing' })
  status: string; // trialing | active | past_due | canceled

  @Column({ nullable: true })
  razorpayCustomerId: string;

  @Column({ nullable: true })
  razorpaySubscriptionId: string;

  @Column({ nullable: true })
  razorpayPlanId: string;

  @Column({ nullable: true, type: 'timestamp' })
  currentPeriodEnd: Date;

  @Column({ default: 0, type: 'int' })
  seatCount: number;
}
