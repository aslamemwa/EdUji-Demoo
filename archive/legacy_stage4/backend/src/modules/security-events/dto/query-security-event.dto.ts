import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, IsUUID, Max, Min } from 'class-validator';

export class QuerySecurityEventDto {
  @IsUUID()
  @IsOptional()
  exam_attempt_id?: string;

  @IsUUID()
  @IsOptional()
  student_id?: string;

  @IsString()
  @IsOptional()
  event_type?: string;

  @IsInt()
  @Min(1)
  @Max(100)
  @IsOptional()
  @Type(() => Number)
  limit?: number = 50;

  @IsInt()
  @Min(0)
  @IsOptional()
  @Type(() => Number)
  offset?: number = 0;
}
