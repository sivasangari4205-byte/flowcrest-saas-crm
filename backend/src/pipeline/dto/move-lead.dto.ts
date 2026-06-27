import { IsEnum, IsInt, IsOptional, Min } from 'class-validator';
import { LeadStage } from '../../common/enums/lead-stage.enum';

export class MoveLeadDto {
  @IsEnum(LeadStage)
  stage: LeadStage;

  @IsOptional()
  @IsInt()
  @Min(0)
  position?: number;
}
