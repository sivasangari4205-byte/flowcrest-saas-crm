import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Activity } from './entities/activity.entity';
import { ActivityType } from '../common/enums/activity-type.enum';

@Injectable()
export class ActivitiesService {
  constructor(
    @InjectRepository(Activity) private activitiesRepo: Repository<Activity>,
  ) {}

  async log(type: ActivityType, description: string, actorName: string, actorId: string, organizationId: string) {
    const activity = this.activitiesRepo.create({ type, description, actorName, actorId, organizationId });
    return this.activitiesRepo.save(activity);
  }

  async recent(organizationId: string, limit = 10): Promise<Activity[]> {
    return this.activitiesRepo.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
      take: limit,
    });
  }
}
