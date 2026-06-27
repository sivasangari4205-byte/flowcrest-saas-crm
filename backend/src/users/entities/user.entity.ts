import { Column, Entity } from 'typeorm';
import { Exclude } from 'class-transformer';
import { TenantBaseEntity } from '../../common/entities/tenant-base.entity';
import { Role } from '../../common/enums/role.enum';

@Entity('users')
export class User extends TenantBaseEntity {
  @Column()
  name: string;

  @Column({ unique: true })
  email: string;

  @Exclude()
  @Column()
  password: string;

  @Column({ default: Role.SALES })
  role: Role;

  @Column({ nullable: true })
  phone: string;

  @Column({ nullable: true, type: 'text' })
  profilePicture: string; // base64 data URL or external URL

  @Column({ default: true })
  isActive: boolean;
}
