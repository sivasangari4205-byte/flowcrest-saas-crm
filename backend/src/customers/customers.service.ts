import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Customer } from './entities/customer.entity';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { ActivitiesService } from '../activities/activities.service';
import { ActivityType } from '../common/enums/activity-type.enum';
import { WorkflowsService } from '../workflows/workflows.service';
import { WorkflowTrigger } from '../common/enums/workflow-trigger.enum';

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private customersRepo: Repository<Customer>,
    private activitiesService: ActivitiesService,
    private workflowsService: WorkflowsService,
  ) {}

  async findAll(organizationId: string): Promise<Customer[]> {
    return this.customersRepo.find({
      where: { organizationId },
      relations: ['assignedTo'],
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string, organizationId: string): Promise<Customer> {
    const customer = await this.customersRepo.findOne({
      where: { id, organizationId },
      relations: ['assignedTo'],
    });
    if (!customer) throw new NotFoundException('Customer not found');
    return customer;
  }

  async create(dto: CreateCustomerDto, actorName: string, actorId: string, organizationId: string): Promise<Customer> {
    const customer = this.customersRepo.create({ ...dto, createdById: actorId, organizationId });
    const saved = await this.customersRepo.save(customer);
    await this.activitiesService.log(
      ActivityType.CUSTOMER_ADDED,
      `New customer "${saved.name}" was added`,
      actorName,
      actorId,
      organizationId,
    );
    // Fire workflows
    this.workflowsService.fire(WorkflowTrigger.CUSTOMER_CREATED, {
      name: saved.name,
      email: saved.email,
      company: saved.company,
      status: saved.status,
      priority: saved.priority,
    }, organizationId).catch(() => {});
    return saved;
  }

  async update(id: string, dto: UpdateCustomerDto, actorName: string, actorId: string, organizationId: string): Promise<Customer> {
    const customer = await this.findOne(id, organizationId);
    const prevStatus = customer.status;
    Object.assign(customer, dto);
    const saved = await this.customersRepo.save(customer);
    await this.activitiesService.log(
      ActivityType.CUSTOMER_UPDATED,
      `Customer "${saved.name}" was updated`,
      actorName,
      actorId,
      organizationId,
    );
    if (prevStatus !== saved.status) {
      this.workflowsService.fire(WorkflowTrigger.CUSTOMER_STATUS_CHANGED, {
        name: saved.name,
        email: saved.email,
        previousStatus: prevStatus,
        status: saved.status,
      }, organizationId).catch(() => {});
    }
    return saved;
  }

  async remove(id: string, organizationId: string): Promise<{ message: string }> {
    const customer = await this.findOne(id, organizationId);
    await this.customersRepo.remove(customer);
    return { message: 'Customer deleted successfully' };
  }

  async count(organizationId: string): Promise<number> {
    return this.customersRepo.count({ where: { organizationId } });
  }
}
