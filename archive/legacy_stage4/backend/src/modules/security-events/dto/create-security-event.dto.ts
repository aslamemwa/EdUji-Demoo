import { IsDateString, IsNotEmpty, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateSecurityEventDto {
  @IsUUID()
  @IsOptional()
  exam_attempt_id?: string;

  @IsUUID()
  @IsOptional()
  student_id?: string;

  @IsString()
  @IsNotEmpty()
  event_type: string;

  @IsString()
  @IsOptional()
  detail?: string;

  @IsDateString()
  @IsOptional()
  client_reported_at?: string;
}
