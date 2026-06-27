import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { CustomersService } from './customers.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('customers')
@UseGuards(RolesGuard)
export class CustomersController {
  constructor(private customersService: CustomersService) {}

  @Get()
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES, Role.SUPPORT)
  findAll(@CurrentUser('organizationId') orgId: string) {
    return this.customersService.findAll(orgId);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES, Role.SUPPORT)
  findOne(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.customersService.findOne(id, orgId);
  }

  @Post()
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES)
  create(
    @Body() dto: CreateCustomerDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') orgId: string,
  ) {
    return this.customersService.create(dto, actorName, actorId, orgId);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES)
  update(
    @Param('id') id: string,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') orgId: string,
  ) {
    return this.customersService.update(id, dto, actorName, actorId, orgId);
  }

  @Delete(':id')
  @Roles(Role.OWNER, Role.ADMIN, Role.SALES)
  remove(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.customersService.remove(id, orgId);
  }
}
