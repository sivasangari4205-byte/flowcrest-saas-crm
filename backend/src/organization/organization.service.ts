import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Organization } from './entities/organization.entity';

@Injectable()
export class OrganizationService {
  constructor(
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
  ) {}

  async create(name: string, subdomain: string): Promise<Organization> {
    const existing = await this.orgRepo.findOne({ where: { subdomain } });
    if (existing) {
      throw new ConflictException(`Subdomain '${subdomain}' is already taken.`);
    }
    const org = this.orgRepo.create({ name, subdomain });
    return this.orgRepo.save(org);
  }

  async findOne(id: string): Promise<Organization> {
    const org = await this.orgRepo.findOne({ where: { id } });
    if (!org) {
      throw new NotFoundException(`Organization with ID '${id}' not found.`);
    }
    return org;
  }

  async findBySubdomain(subdomain: string): Promise<Organization> {
    const org = await this.orgRepo.findOne({ where: { subdomain } });
    if (!org) {
      throw new NotFoundException(`Organization with subdomain '${subdomain}' not found.`);
    }
    return org;
  }

  async findAll(): Promise<Organization[]> {
    return this.orgRepo.find();
  }

  async updatePlan(id: string, stripeCustomerId: string, stripeSubscriptionId: string, planStatus: string): Promise<Organization> {
    const org = await this.findOne(id);
    org.stripeCustomerId = stripeCustomerId;
    org.stripeSubscriptionId = stripeSubscriptionId;
    org.planStatus = planStatus;
    return this.orgRepo.save(org);
  }
}
