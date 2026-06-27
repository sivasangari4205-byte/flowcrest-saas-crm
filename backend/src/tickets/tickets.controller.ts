import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('tickets')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN, Role.SUPPORT)
export class TicketsController {
  constructor(private ticketsService: TicketsService) {}

  @Get()
  findAll(@CurrentUser('organizationId') orgId: string) {
    return this.ticketsService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.ticketsService.findOne(id, orgId);
  }

  @Post()
  create(
    @Body() dto: CreateTicketDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.ticketsService.create(dto, actorName, actorId, organizationId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateTicketDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.ticketsService.update(id, dto, actorName, actorId, organizationId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.ticketsService.remove(id, orgId);
  }
}
