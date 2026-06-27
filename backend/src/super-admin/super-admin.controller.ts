import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards } from '@nestjs/common';
import { SuperAdminService } from './super-admin.service';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';

@Controller('super-admin')
@UseGuards(RolesGuard)
@Roles(Role.SUPER_ADMIN)
export class SuperAdminController {
  constructor(private superAdminService: SuperAdminService) {}

  @Get('stats')
  getPlatformStats() {
    return this.superAdminService.getPlatformStats();
  }

  // ── Organizations ──
  @Get('organizations')
  getAllOrganizations() {
    return this.superAdminService.getAllOrganizations();
  }

  @Get('organizations/:id')
  getOrganizationDetail(@Param('id') id: string) {
    return this.superAdminService.getOrganizationDetail(id);
  }

  @Post('organizations')
  createOrganization(
    @Body('orgName') orgName: string,
    @Body('subdomain') subdomain: string,
    @Body('adminName') adminName: string,
    @Body('adminEmail') adminEmail: string,
    @Body('adminPassword') adminPassword: string,
  ) {
    return this.superAdminService.createOrganizationWithAdmin(orgName, subdomain, adminName, adminEmail, adminPassword);
  }

  @Patch('organizations/:id')
  updateOrganization(@Param('id') id: string, @Body() data: { name?: string; subdomain?: string; planStatus?: string }) {
    return this.superAdminService.updateOrganization(id, data);
  }

  @Patch('organizations/:id/suspend')
  suspendOrganization(@Param('id') id: string) {
    return this.superAdminService.suspendOrganization(id);
  }

  @Patch('organizations/:id/reactivate')
  reactivateOrganization(@Param('id') id: string) {
    return this.superAdminService.reactivateOrganization(id);
  }

  @Delete('organizations/:id')
  deleteOrganization(@Param('id') id: string) {
    return this.superAdminService.deleteOrganization(id);
  }

  // ── Users ──
  @Get('users')
  getAllUsers() {
    return this.superAdminService.getAllUsers();
  }

  @Get('users/:id/impersonate')
  impersonateUser(@Param('id') id: string) {
    return this.superAdminService.impersonateUser(id);
  }

  @Patch('users/:id/toggle-status')
  toggleUserStatus(@Param('id') id: string) {
    return this.superAdminService.toggleUserStatus(id);
  }

  // ── Subscriptions ──
  @Get('subscriptions')
  getAllSubscriptions() {
    return this.superAdminService.getAllSubscriptions();
  }

  @Patch('subscriptions/:orgId/override')
  overridePlan(
    @Param('orgId') orgId: string,
    @Body('plan') plan: string,
    @Body('status') status: string,
  ) {
    return this.superAdminService.overridePlan(orgId, plan, status);
  }
}
