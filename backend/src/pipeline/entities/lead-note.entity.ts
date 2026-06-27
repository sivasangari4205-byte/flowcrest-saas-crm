import { Column, Entity, ManyToOne, JoinColumn } from 'typeorm';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { Lead } from './lead.entity';

@Entity('lead_notes')
export class LeadNote extends TenantBaseEntity {
  @Column()
  leadId: string;

  @ManyToOne(() => Lead, (l) => l.notesList, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'leadId' })
  lead: Lead;

  @Column({ type: 'text' })
  content: string;

  @Column({ nullable: true })
  authorName: string;
}
