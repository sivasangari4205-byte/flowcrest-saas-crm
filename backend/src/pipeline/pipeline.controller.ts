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
import { PipelineService } from './pipeline.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { MoveLeadDto } from './dto/move-lead.dto';
import { CreateNoteDto } from './dto/create-note.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { Role } from '../common/enums/role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('pipeline')
@UseGuards(RolesGuard)
@Roles(Role.ADMIN, Role.SALES)
export class PipelineController {
  constructor(private pipelineService: PipelineService) {}

  @Get()
  findAll(@CurrentUser('organizationId') organizationId: string) {
    return this.pipelineService.findAll(organizationId);
  }

  @Get(':id')
  findOne(
    @Param('id') id: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.findOne(id, organizationId);
  }

  @Post()
  create(
    @Body() dto: CreateLeadDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.create(dto, actorName, actorId, organizationId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateLeadDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.update(id, dto, actorName, actorId, organizationId);
  }

  @Patch(':id/move')
  move(
    @Param('id') id: string,
    @Body() dto: MoveLeadDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('userId') actorId: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.move(id, dto, actorName, actorId, organizationId);
  }

  @Post(':id/notes')
  addNote(
    @Param('id') id: string,
    @Body() dto: CreateNoteDto,
    @CurrentUser('name') actorName: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.addNote(id, dto, actorName, organizationId);
  }

  @Delete(':id')
  remove(
    @Param('id') id: string,
    @CurrentUser('organizationId') organizationId: string,
  ) {
    return this.pipelineService.remove(id, organizationId);
  }
}
