import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { WorkflowsService } from './workflows.service';
import { CreateWorkflowDto } from './dto/create-workflow.dto';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';

@Roles(Role.ADMIN, Role.OWNER)
@Controller('workflows')
export class WorkflowsController {
  constructor(private workflowsService: WorkflowsService) {}

  @Get()
  findAll(@CurrentUser('organizationId') orgId: string) {
    return this.workflowsService.findAll(orgId);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.workflowsService.findOne(id, orgId);
  }

  @Get(':id/executions')
  getExecutions(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.workflowsService.getExecutions(id, orgId);
  }

  @Post()
  create(
    @Body() dto: CreateWorkflowDto,
    @CurrentUser('userId') userId: string,
    @CurrentUser('organizationId') orgId: string,
  ) {
    return this.workflowsService.create(dto, userId, orgId);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: Partial<CreateWorkflowDto>,
    @CurrentUser('organizationId') orgId: string,
  ) {
    return this.workflowsService.update(id, dto, orgId);
  }

  @Patch(':id/toggle')
  toggle(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.workflowsService.toggle(id, orgId);
  }

  @Delete(':id')
  remove(@Param('id') id: string, @CurrentUser('organizationId') orgId: string) {
    return this.workflowsService.remove(id, orgId);
  }
}
