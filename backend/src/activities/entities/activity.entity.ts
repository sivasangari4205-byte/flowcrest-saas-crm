import { Column, Entity } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { ActivityType } from '../../common/enums/activity-type.enum';

@Entity('activities')
export class Activity extends TenantBaseEntity {
  @Column()
  type: ActivityType;

  @Column()
  description: string;

  @Column({ nullable: true })
  actorName: string;

  @Column({ nullable: true })
  actorId: string;
}
