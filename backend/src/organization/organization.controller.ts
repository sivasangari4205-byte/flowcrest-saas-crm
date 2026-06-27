import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { OrganizationService } from './organization.service';

@Controller('organizations')
export class OrganizationController {
  constructor(private readonly orgService: OrganizationService) {}

  @Post()
  async register(@Body('name') name: string, @Body('subdomain') subdomain: string) {
    return this.orgService.create(name, subdomain);
  }

  @Get('check/:subdomain')
  async checkSubdomain(@Param('subdomain') subdomain: string) {
    try {
      const org = await this.orgService.findBySubdomain(subdomain);
      return { exists: true, name: org.name };
    } catch {
      return { exists: false };
    }
  }

  @Get()
  async listAll() {
    return this.orgService.findAll();
  }
}
