import { IsString, IsOptional, IsArray, IsBoolean, IsEnum } from 'class-validator';
import { WorkflowTrigger } from '../../common/enums/workflow-trigger.enum';

export class CreateWorkflowDto {
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsEnum(WorkflowTrigger)
  trigger: WorkflowTrigger;

  @IsOptional()
  @IsArray()
  conditions?: Record<string, any>[];

  @IsArray()
  actions: Record<string, any>[];

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
