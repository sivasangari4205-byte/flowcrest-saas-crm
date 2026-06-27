import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { ApiKeysService } from './api-keys.service';
import { CreateApiKeyDto } from './dto/create-api-key.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Roles(Role.ADMIN, Role.OWNER)
@Controller('api-keys')
export class ApiKeysController {
  constructor(private apiKeysService: ApiKeysService) {}

  @Get()
  findAll(@CurrentUser('organizationId') orgId: string) {
    return this.apiKeysService.findAll(orgId);
  }

  @Get('stats')
  stats(@CurrentUser('organizationId') orgId: string) {
    return this.apiKeysService.getStats(orgId);
  }

  @Post()
  create(
    @Body() dto: CreateApiKeyDto,
    @CurrentUser('userId') userId: string,
    @CurrentUser('organizationId') orgId: string,
  ) {
    return this.apiKeysService.create(dto, userId, orgId);
  }

  @Delete(':id/revoke')
  revoke(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.apiKeysService.revoke(id, orgId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.apiKeysService.remove(id, orgId);
  }
}
