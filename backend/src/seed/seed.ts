import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { UsersService } from '../users/users.service';
import { CustomersService } from '../customers/customers.service';
import { PipelineService } from '../pipeline/pipeline.service';
import { TicketsService } from '../tickets/tickets.service';
import { OrganizationService } from '../organization/organization.service';
import { Role } from '../common/enums/role.enum';
import { CustomerStatus } from '../common/enums/customer-status.enum';
import { Priority } from '../common/enums/priority.enum';
import { LeadStage } from '../common/enums/lead-stage.enum';
import { getRepository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

async function seed() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const usersService = app.get(UsersService);
  const customersService = app.get(CustomersService);
  const pipelineService = app.get(PipelineService);
  const ticketsService = app.get(TicketsService);
  const orgService = app.get(OrganizationService);

  console.log('🌱 Seeding Flowcrest CRM...');

  // ---- Super Admin (platform-wide, no org) ----
  const existingSuperAdmin = await usersService.findByEmail('superadmin@flowcrest.com');
  if (!existingSuperAdmin) {
    // Create a dummy org for super admin to satisfy FK constraint
    let superOrg: any;
    try {
      superOrg = await orgService.findBySubdomain('superadmin');
    } catch {
      superOrg = await orgService.create('Flowcrest Platform', 'superadmin');
    }
    await usersService.create(
      {
        name: 'Super Admin',
        email: 'superadmin@flowcrest.com',
        password: 'SuperAdmin@123',
        role: Role.SUPER_ADMIN,
        phone: '9000000000',
      },
      superOrg.id,
    );
    console.log('✅ Created Super Admin → superadmin@flowcrest.com / SuperAdmin@123');
  }

  // ---- Demo Organization ----
  let org: Awaited<ReturnType<typeof orgService.create>>;
  try {
    org = await orgService.findBySubdomain('demo');
  } catch {
    org = await orgService.create('Flowcrest Demo', 'demo');
  }
  const organizationId = org.id;

  const existingCount = await usersService.count(organizationId);
  if (existingCount > 0) {
    console.log('⚠️  Demo org already has users. Skipping demo seed.');
    await app.close();
    return;
  }

  // ---- Demo Users ----
  const admin = await usersService.create(
    { name: 'Asha Admin', email: 'admin@flowcrest.com', password: 'Admin@123', role: Role.ADMIN, phone: '9000000001' },
    organizationId,
  );
  const sales = await usersService.create(
    { name: 'Kumar (Sales)', email: 'sales@flowcrest.com', password: 'Sales@123', role: Role.SALES, phone: '9000000002' },
    organizationId,
  );
  const support = await usersService.create(
    { name: 'Arun (Support)', email: 'support@flowcrest.com', password: 'Support@123', role: Role.SUPPORT, phone: '9000000003' },
    organizationId,
  );
  console.log('✅ Created 3 demo users (admin / sales / support)');

  // ---- Customers ----
  const ravi = await customersService.create(
    { name: 'Ravi Kumar', phone: '9876543210', email: 'ravi.kumar@example.com', company: 'Kumar Textiles', address: 'Madurai, Tamil Nadu', status: CustomerStatus.INTERESTED, priority: Priority.HIGH, assignedToId: sales.id },
    sales.name, sales.id, organizationId,
  );
  const priya = await customersService.create(
    { name: 'Priya Shankar', phone: '9123456780', email: 'priya.s@example.com', company: 'Shankar Exports', address: 'Coimbatore, Tamil Nadu', status: CustomerStatus.CONVERTED, priority: Priority.MEDIUM, assignedToId: sales.id },
    sales.name, sales.id, organizationId,
  );
  const arunC = await customersService.create(
    { name: 'Arun Vel', phone: '9988776655', email: 'arun.vel@example.com', company: 'Vel Logistics', address: 'Nagercoil, Tamil Nadu', status: CustomerStatus.NEW, priority: Priority.LOW, assignedToId: sales.id },
    sales.name, sales.id, organizationId,
  );
  console.log('✅ Created sample customers');

  // ---- Pipeline ----
  await pipelineService.create({ title: 'Ravi Kumar — Bulk Order Enquiry', customerId: ravi.id, stage: LeadStage.CONTACTED, priority: Priority.HIGH, value: 75000, assignedToId: sales.id }, sales.name, sales.id, organizationId);
  await pipelineService.create({ title: 'Priya Shankar — Export Deal', customerId: priya.id, stage: LeadStage.WON, priority: Priority.MEDIUM, value: 150000, assignedToId: sales.id }, sales.name, sales.id, organizationId);
  await pipelineService.create({ title: 'Arun Vel — New Enquiry', customerId: arunC.id, stage: LeadStage.NEW_LEAD, priority: Priority.LOW, value: 30000, assignedToId: sales.id }, sales.name, sales.id, organizationId);
  console.log('✅ Created sample pipeline leads');

  // ---- Tickets ----
  await ticketsService.create({ customerId: ravi.id, issue: 'Delayed shipment for last order', description: 'Customer reports order has not arrived after 2 weeks.', priority: Priority.HIGH, assignedToId: support.id }, support.name, support.id, organizationId);
  await ticketsService.create({ customerId: priya.id, issue: 'Invoice mismatch', description: 'Amount on invoice differs from quoted price.', priority: Priority.MEDIUM, assignedToId: support.id }, support.name, support.id, organizationId);
  console.log('✅ Created sample tickets');

  console.log('\n🎉 Seed complete!');
  console.log('   Super Admin → superadmin@flowcrest.com / SuperAdmin@123');
  console.log('   Admin       → admin@flowcrest.com / Admin@123');
  console.log('   Sales       → sales@flowcrest.com / Sales@123');
  console.log('   Support     → support@flowcrest.com / Support@123\n');

  await app.close();
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
