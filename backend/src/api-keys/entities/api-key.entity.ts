import { Column, Entity } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';

@Entity('api_keys')
export class ApiKey extends TenantBaseEntity {
  @Column()
  name: string; // human label e.g. "Production App"

  @Column({ unique: true })
  keyHash: string; // sha256 of the actual key (never store plaintext)

  @Column()
  keyPrefix: string; // first 8 chars for display e.g. "fc_live_"

  @Column({ type: 'jsonb', default: [] })
  scopes: string[]; // ['customers:read', 'pipeline:read', 'tickets:read']

  @Column({ default: true })
  isActive: boolean;

  @Column({ default: 0 })
  requestCount: number;

  @Column({ nullable: true, type: 'timestamp' })
  lastUsedAt: Date;

  @Column({ nullable: true })
  createdById: string;
}
