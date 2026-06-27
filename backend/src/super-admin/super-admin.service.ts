import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcryptjs';
import { Organization } from '../organization/entities/organization.entity';
import { User } from '../users/entities/user.entity';
import { Subscription } from '../billing/billing.entity';
import { Role } from '../common/enums/role.enum';

@Injectable()
export class SuperAdminService {
  constructor(
    @InjectRepository(Organization) private orgRepo: Repository<Organization>,
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Subscription) private subRepo: Repository<Subscription>,
  ) {}

  // ─── Platform Stats ───────────────────────────────────────────────
  async getPlatformStats() {
    const [totalOrgs, totalUsers, subscriptions] = await Promise.all([
      this.orgRepo.count(),
      this.userRepo.count(),
      this.subRepo.find(),
    ]);

    const activeSubscriptions = subscriptions.filter(s => s.status === 'active').length;
    const trialSubscriptions = subscriptions.filter(s => s.status === 'trialing').length;
    const mrr = subscriptions
      .filter(s => s.status === 'active')
      .reduce((sum, s) => {
        const prices: Record<string, number> = { starter: 999, pro: 2999, enterprise: 9999 };
        return sum + (prices[s.plan] || 0);
      }, 0);

    const planBreakdown = { starter: 0, pro: 0, enterprise: 0, trialing: 0, canceled: 0 };
    for (const sub of subscriptions) {
      if (sub.status === 'active') {
        planBreakdown[sub.plan as keyof typeof planBreakdown] = (planBreakdown[sub.plan as keyof typeof planBreakdown] || 0) + 1;
      } else {
        planBreakdown[sub.status as keyof typeof planBreakdown] = (planBreakdown[sub.status as keyof typeof planBreakdown] || 0) + 1;
      }
    }

    // Org growth last 6 months
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
    const recentOrgs = await this.orgRepo
      .createQueryBuilder('org')
      .where('org.created_at >= :date', { date: sixMonthsAgo })
      .select("TO_CHAR(org.created_at, 'Mon YYYY')", 'month')
      .addSelect('COUNT(*)', 'count')
      .groupBy("TO_CHAR(org.created_at, 'Mon YYYY')")
      .orderBy("MIN(org.created_at)")
      .getRawMany();

    return {
      totalOrgs,
      totalUsers,
      activeSubscriptions,
      trialSubscriptions,
      mrr,
      planBreakdown,
      orgGrowth: recentOrgs,
    };
  }

  // ─── Organizations ────────────────────────────────────────────────
  async getAllOrganizations() {
    const orgs = await this.orgRepo.find({ order: { createdAt: 'DESC' } });
    const result = await Promise.all(
      orgs.map(async (org) => {
        const [userCount, sub] = await Promise.all([
          this.userRepo.count({ where: { organizationId: org.id } }),
          this.subRepo.findOne({ where: { organizationId: org.id } }),
        ]);
        return { ...org, userCount, subscription: sub };
      }),
    );
    return result;
  }

  async getOrganizationDetail(orgId: string) {
    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    if (!org) throw new NotFoundException('Organization not found');
    const [users, sub] = await Promise.all([
      this.userRepo.find({ where: { organizationId: orgId }, order: { createdAt: 'DESC' } }),
      this.subRepo.findOne({ where: { organizationId: orgId } }),
    ]);
    return { ...org, users, subscription: sub };
  }

  async createOrganizationWithAdmin(
    orgName: string,
    subdomain: string,
    adminName: string,
    adminEmail: string,
    adminPassword: string,
  ) {
    // Check subdomain
    const existing = await this.orgRepo.findOne({ where: { subdomain } });
    if (existing) throw new ConflictException(`Subdomain '${subdomain}' already taken`);

    // Check email
    const existingUser = await this.userRepo.findOne({ where: { email: adminEmail } });
    if (existingUser) throw new ConflictException('Email already in use');

    // Create org
    const org = await this.orgRepo.save(this.orgRepo.create({ name: orgName, subdomain }));

    // Create admin user
    const hashed = await bcrypt.hash(adminPassword, 10);
    const user = await this.userRepo.save(
      this.userRepo.create({
        name: adminName,
        email: adminEmail,
        password: hashed,
        role: Role.ADMIN,
        organizationId: org.id,
      }),
    );

    // Create trial subscription
    await this.subRepo.save(
      this.subRepo.create({ organizationId: org.id, plan: 'trialing', status: 'trialing', seatCount: 3 }),
    );

    return { org, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
  }

  async updateOrganization(orgId: string, data: { name?: string; subdomain?: string; planStatus?: string }) {
    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    if (!org) throw new NotFoundException('Organization not found');
    Object.assign(org, data);
    return this.orgRepo.save(org);
  }

  async suspendOrganization(orgId: string) {
    // Deactivate all users in the org
    await this.userRepo.update({ organizationId: orgId }, { isActive: false });
    const sub = await this.subRepo.findOne({ where: { organizationId: orgId } });
    if (sub) { sub.status = 'canceled'; await this.subRepo.save(sub); }
    return { message: 'Organization suspended' };
  }

  async reactivateOrganization(orgId: string) {
    await this.userRepo.update({ organizationId: orgId }, { isActive: true });
    return { message: 'Organization reactivated' };
  }

  async deleteOrganization(orgId: string) {
    const org = await this.orgRepo.findOne({ where: { id: orgId } });
    if (!org) throw new NotFoundException('Organization not found');
    await this.orgRepo.remove(org); // cascades to users, customers, etc.
    return { message: 'Organization deleted' };
  }

  // ─── Users (Platform-wide) ────────────────────────────────────────
  async getAllUsers() {
    return this.userRepo.find({ order: { createdAt: 'DESC' } });
  }

  async impersonateUser(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    // Return user info so super admin can "view as" this user
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      organizationId: user.organizationId,
    };
  }

  async toggleUserStatus(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    user.isActive = !user.isActive;
    return this.userRepo.save(user);
  }

  // ─── Subscriptions (Platform-wide) ───────────────────────────────
  async getAllSubscriptions() {
    const subs = await this.subRepo.find({ order: { createdAt: 'DESC' } });
    return Promise.all(
      subs.map(async (sub) => {
        const org = await this.orgRepo.findOne({ where: { id: sub.organizationId } });
        return { ...sub, organization: org };
      }),
    );
  }

  async overridePlan(orgId: string, plan: string, status: string) {
    let sub = await this.subRepo.findOne({ where: { organizationId: orgId } });
    if (!sub) sub = this.subRepo.create({ organizationId: orgId });
    sub.plan = plan;
    sub.status = status;
    const prices: Record<string, number> = { starter: 5, pro: 20, enterprise: 999 };
    sub.seatCount = prices[plan] || 3;
    sub.currentPeriodEnd = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    return this.subRepo.save(sub);
  }
}
